package starter.app.web;

import java.io.IOException;
import java.util.List;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.web.servlet.config.annotation.*;
import org.springframework.web.servlet.resource.*;

@Configuration(proxyBeanMethods = false)
public class SpaWebConfig implements WebMvcConfigurer {
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/**")
                .addResourceLocations("classpath:/static/")
                .resourceChain(false)
                .addResolver(new SpaResourceResolver());
    }

    private static class SpaResourceResolver extends AbstractResourceResolver {
        @Override
        protected Resource resolveResourceInternal(HttpServletRequest request, String path,
                List<? extends Resource> locations, ResourceResolverChain chain) {
            Resource resource = chain.resolveResource(request, path, locations);
            if (resource != null || request == null || !isPageRequest(request, path)) {
                return resource;
            }
            for (Resource location : locations) {
                try {
                    Resource index = location.createRelative("index.html");
                    if (index.exists() && index.isReadable()) {
                        return index;
                    }
                } catch (IOException ignored) {
                    // Continue to the next configured static location.
                }
            }
            return null;
        }

        private boolean isPageRequest(HttpServletRequest request, String path) {
            if (!List.of("GET", "HEAD").contains(request.getMethod())) {
                return false;
            }
            String root = path.split("/", 2)[0];
            if (List.of("api", "error", "actuator", "assets", ".well-known").contains(root)
                    || path.contains(".")) {
                return false;
            }
            String accept = request.getHeader("Accept");
            if (accept == null) {
                return false;
            }
            try {
                return MediaType.parseMediaTypes(accept).stream()
                        .anyMatch(type -> type.getQualityValue() > 0
                                && type.getType().equals("text")
                                && type.getSubtype().equals("html"));
            } catch (IllegalArgumentException invalidAccept) {
                return false;
            }
        }

        @Override
        protected String resolveUrlPathInternal(String path, List<? extends Resource> locations,
                ResourceResolverChain chain) {
            return chain.resolveUrlPath(path, locations);
        }
    }
}
