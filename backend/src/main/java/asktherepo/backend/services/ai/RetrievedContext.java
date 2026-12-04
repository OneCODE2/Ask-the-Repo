package asktherepo.backend.services.ai;

import java.util.List;

import asktherepo.backend.dto.CitationDto;

public record RetrievedContext(
        List<CitationDto> citations,
        String contextText) {
}
