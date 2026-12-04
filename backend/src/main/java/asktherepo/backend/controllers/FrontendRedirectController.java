package asktherepo.backend.controllers;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.servlet.view.RedirectView;

/**
 * Backend has no HTML login page — send browsers to the Next.js frontend.
 */
@Controller
public class FrontendRedirectController {

    private final String frontendUrl;

    public FrontendRedirectController(@Value("${app.frontend-url}") String frontendUrl) {
        this.frontendUrl = frontendUrl.endsWith("/")
                ? frontendUrl.substring(0, frontendUrl.length() - 1)
                : frontendUrl;
    }

    @GetMapping({"/", "/login"})
    public RedirectView toFrontendLogin() {
        return new RedirectView(frontendUrl + "/login");
    }
}
