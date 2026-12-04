package asktherepo.backend.services.github;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Map;

import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class GithubApiClient {

    private static final String API_BASE = "https://api.github.com";

    private static final ParameterizedTypeReference<List<Map<String, Object>>> LIST_MAP =
            new ParameterizedTypeReference<>() {};
    private static final ParameterizedTypeReference<Map<String, Object>> MAP =
            new ParameterizedTypeReference<>() {};

    public List<Map<String, Object>> listUserRepos(String accessToken) {
        List<Map<String, Object>> all = new ArrayList<>();
        int page = 1;
        while (page <= 10) {
            final int currentPage = page;
            List<Map<String, Object>> pageRepos = apiClient(accessToken)
                    .get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/user/repos")
                            .queryParam("affiliation", "owner,collaborator,organization_member")
                            .queryParam("sort", "updated")
                            .queryParam("per_page", 100)
                            .queryParam("page", currentPage)
                            .build())
                    .retrieve()
                    .body(LIST_MAP);
            if (pageRepos == null || pageRepos.isEmpty()) {
                break;
            }
            all.addAll(pageRepos);
            if (pageRepos.size() < 100) {
                break;
            }
            page++;
        }
        return all;
    }

    public Map<String, Object> getRepoTree(String accessToken, String owner, String repo, String branch) {
        return apiClient(accessToken)
                .get()
                .uri("/repos/{owner}/{repo}/git/trees/{branch}?recursive=1", owner, repo, branch)
                .retrieve()
                .body(MAP);
    }

    public String getFileContent(String accessToken, String owner, String repo, String path) {
        Map<String, Object> body = apiClient(accessToken)
                .get()
                .uri("/repos/{owner}/{repo}/contents/{path}", owner, repo, path)
                .retrieve()
                .body(MAP);
        if (body == null) {
            return null;
        }
        Object encoding = body.get("encoding");
        Object content = body.get("content");
        if (content == null) {
            return null;
        }
        if ("base64".equals(String.valueOf(encoding))) {
            String raw = String.valueOf(content).replaceAll("\\s", "");
            return new String(Base64.getDecoder().decode(raw), StandardCharsets.UTF_8);
        }
        return String.valueOf(content);
    }

    /**
     * Downloads a repo archive. GitHub returns 302 to codeload; we follow that Location
     * without the GitHub JSON Accept / Authorization headers (those break the binary download).
     */
    public byte[] downloadZipball(String accessToken, String owner, String repo, String ref) {
        String redirectUrl = apiClient(accessToken)
                .get()
                .uri("/repos/{owner}/{repo}/zipball/{ref}", owner, repo, ref)
                .exchange((request, response) -> {
                    HttpStatusCode status = response.getStatusCode();
                    if (status.is3xxRedirection()) {
                        String location = response.getHeaders().getFirst(HttpHeaders.LOCATION);
                        if (location == null || location.isBlank()) {
                            throw new IllegalStateException("GitHub zipball redirect missing Location header");
                        }
                        return location;
                    }
                    if (status.is2xxSuccessful()) {
                        // Some environments may return the body directly.
                        byte[] body = response.getBody().readAllBytes();
                        if (body.length > 0) {
                            // Signal "already have bytes" via a special marker path handled below
                            return "data:" + Base64.getEncoder().encodeToString(body);
                        }
                    }
                    throw new IllegalStateException(
                            "Unexpected GitHub zipball response status: " + status.value());
                });

        if (redirectUrl.startsWith("data:")) {
            return Base64.getDecoder().decode(redirectUrl.substring("data:".length()));
        }

        log.info("Fetching zipball from redirect for {}/{}@{}", owner, repo, ref);
        byte[] zip = RestClient.builder()
                .requestFactory(new JdkClientHttpRequestFactory())
                .build()
                .get()
                .uri(URI.create(redirectUrl))
                .accept(MediaType.APPLICATION_OCTET_STREAM, MediaType.ALL)
                .header(HttpHeaders.USER_AGENT, "AskTheRepo")
                .retrieve()
                .body(byte[].class);

        if (zip == null || zip.length == 0) {
            throw new IllegalStateException("Empty zipball download from GitHub codeload");
        }
        return zip;
    }

    private RestClient apiClient(String accessToken) {
        // Disable auto-redirect so we can strip auth/accept on the codeload hop.
        java.net.http.HttpClient jdkClient = java.net.http.HttpClient.newBuilder()
                .followRedirects(java.net.http.HttpClient.Redirect.NEVER)
                .build();
        JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory(jdkClient);

        return RestClient.builder()
                .requestFactory(factory)
                .baseUrl(API_BASE)
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken)
                .defaultHeader(HttpHeaders.ACCEPT, "application/vnd.github+json")
                .defaultHeader("X-GitHub-Api-Version", "2022-11-28")
                .defaultHeader(HttpHeaders.USER_AGENT, "AskTheRepo")
                .build();
    }
}
