package asktherepo.backend.services.indexing;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.ai.vectorstore.filter.FilterExpressionBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import asktherepo.backend.entity.IndexStatus;
import asktherepo.backend.entity.Repository;
import asktherepo.backend.exceptions.BadRequestException;
import asktherepo.backend.exceptions.NotFoundException;
import asktherepo.backend.repository.RepositoryRepository;
import asktherepo.backend.services.UserService;
import asktherepo.backend.services.ai.RagSettings;
import asktherepo.backend.services.github.GithubApiClient;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class IndexingService {
    private static final int VECTOR_BATCH_SIZE = 64;
    private static final int PROGRESS_EVERY_N_FILES = 10;

    private final RepositoryRepository repositoryRepository;
    private final UserService userService;
    private final GithubApiClient gitHubApiClient;
    private final CodeFileFilter fileFilter;
    private final CodeChunker codeChunker;
    private final VectorStore vectorStore;

    @Value("${app.indexing.max-file-bytes:102400}")
    private long maxFileBytes;

    public Repository startIndexing(UUID repoId, UUID userId) {
        Repository repo = repositoryRepository.findByIdAndUserId(repoId, userId)
                .orElseThrow(() -> new NotFoundException("Repository not found"));

        if (repo.getIndexStatus() == IndexStatus.INDEXING) {
            throw new BadRequestException("Repository is already being indexed");
        }

        repo.setIndexStatus(IndexStatus.INDEXING);
        repo.setFilesProcessed(0);
        repo.setFilesTotal(0);
        repo.setChunkCount(0);
        repo.setErrorMessage(null);
        repo.setUpdatedAt(Instant.now());
        return repositoryRepository.save(repo);
    }

    @Async("indexingExecutor")
    public void indexAsync(UUID repoId, UUID userId) {
        try {
            doIndex(repoId, userId);
        } catch (Exception ex) {
            log.error("Indexing failed for repo {}", repoId, ex);
            markFailed(repoId, ex.getMessage());
        }
    }

    private void doIndex(UUID repoId, UUID userId) throws IOException {
        Repository repo = repositoryRepository.findById(repoId)
                .orElseThrow(() -> new NotFoundException("Repository not found"));
        String token = userService.decryptAccessToken(userService.requiredById(userId));

        deleteExistingVectors(repoId.toString());

        log.info("Downloading zipball for {}@{}", repo.getFullName(), repo.getDefaultBranch());
        byte[] zipBytes;
        try {
            zipBytes = gitHubApiClient.downloadZipball(
                    token, repo.getOwner(), repo.getName(), repo.getDefaultBranch());
        } catch (Exception ex) {
            log.error("Zipball download failed for {}: {}", repo.getFullName(), ex.getMessage());
            throw new BadRequestException("Failed to download repository archive: " + ex.getMessage());
        }
        if (zipBytes == null || zipBytes.length == 0) {
            throw new BadRequestException("Empty zipball from GitHub");
        }
        log.info("Downloaded {} KB zipball for {}", zipBytes.length / 1024, repo.getFullName());

        List<IndexedFile> files = extractEligibleFiles(zipBytes);
        updateProgress(repoId, files.size(), 0, 0, IndexStatus.INDEXING, null);
        log.info("Indexing {} eligible files for {}", files.size(), repo.getFullName());

        List<Document> batch = new ArrayList<>(VECTOR_BATCH_SIZE);
        int processed = 0;
        int totalChunks = 0;

        for (IndexedFile file : files) {
            try {
                List<Document> chunks = codeChunker.chunkFile(repoId.toString(), file.path(), file.content());
                batch.addAll(chunks);
                totalChunks += chunks.size();
                if (batch.size() >= VECTOR_BATCH_SIZE) {
                    vectorStore.add(batch);
                    batch.clear();
                }
            } catch (Exception ex) {
                log.warn("Skipping file {} in {}: {}", file.path(), repo.getFullName(), ex.getMessage());
            }

            processed++;
            if (processed % PROGRESS_EVERY_N_FILES == 0 || processed == files.size()) {
                updateProgress(repoId, files.size(), processed, totalChunks, IndexStatus.INDEXING, null);
            }
        }

        if (!batch.isEmpty()) {
            vectorStore.add(batch);
        }

        markReady(repoId, files.size(), processed, totalChunks, repo.getFullName());
    }

    private List<IndexedFile> extractEligibleFiles(byte[] zipBytes) throws IOException {
        List<IndexedFile> files = new ArrayList<>();
        try (ZipInputStream zis = new ZipInputStream(new ByteArrayInputStream(zipBytes))) {
            ZipEntry entry;
            while ((entry = zis.getNextEntry()) != null) {
                if (entry.isDirectory()) {
                    continue;
                }
                String relativePath = stripZipRoot(entry.getName());
                if (relativePath.isBlank()) {
                    continue;
                }
                long size = entry.getSize() >= 0 ? entry.getSize() : 0L;
                // Size may be unknown (-1) in some zips; read bytes and check length after.
                byte[] contentBytes = zis.readAllBytes();
                if (size <= 0) {
                    size = contentBytes.length;
                }
                if (!fileFilter.isEligible(relativePath, size, maxFileBytes)) {
                    continue;
                }
                if (contentBytes.length > maxFileBytes) {
                    continue;
                }
                String content = new String(contentBytes, StandardCharsets.UTF_8);
                files.add(new IndexedFile(relativePath, content));
            }
        }
        return files;
    }

    /** GitHub zipball entries are prefixed with "{owner}-{repo}-{sha}/". */
    private static String stripZipRoot(String entryName) {
        String normalized = entryName.replace('\\', '/');
        int slash = normalized.indexOf('/');
        if (slash < 0) {
            return "";
        }
        return normalized.substring(slash + 1);
    }

    private void deleteExistingVectors(String repoId) {
        try {
            var filter = new FilterExpressionBuilder().eq(RagSettings.METADATA_REPO_ID, repoId).build();
            vectorStore.delete(filter);
        } catch (Exception ex) {
            log.warn("Could not delete existing vectors for repo {}: {}", repoId, ex.getMessage());
        }
    }

    @Transactional
    protected void updateProgress(
            UUID repoId,
            int total,
            int processed,
            int chunks,
            IndexStatus status,
            String error) {
        repositoryRepository.findById(repoId).ifPresent(repo -> {
            repo.setFilesTotal(total);
            repo.setFilesProcessed(processed);
            repo.setChunkCount(chunks);
            repo.setIndexStatus(status);
            repo.setErrorMessage(error);
            repo.setUpdatedAt(Instant.now());
            repositoryRepository.save(repo);
        });
    }

    @Transactional
    protected void markReady(UUID repoId, int totalFiles, int processedFiles, int totalChunks, String fullName) {
        repositoryRepository.findById(repoId).ifPresent(repo -> {
            repo.setIndexStatus(IndexStatus.READY);
            repo.setFilesTotal(totalFiles);
            repo.setFilesProcessed(processedFiles);
            repo.setChunkCount(totalChunks);
            repo.setIndexedAt(Instant.now());
            repo.setErrorMessage(null);
            repo.setUpdatedAt(Instant.now());
            repositoryRepository.save(repo);
        });
        log.info("Indexed {} files ({} chunks) for {}", processedFiles, totalChunks, fullName);
    }

    @Transactional
    protected void markFailed(UUID repoId, String message) {
        repositoryRepository.findById(repoId).ifPresent(repo -> {
            repo.setIndexStatus(IndexStatus.FAILED);
            repo.setErrorMessage(message != null && message.length() > 2000
                    ? message.substring(0, 2000)
                    : message);
            repo.setUpdatedAt(Instant.now());
            repositoryRepository.save(repo);
        });
    }

    private record IndexedFile(String path, String content) {
    }
}
