package starter.app.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import starter.app.user.UserService;

@Configuration(proxyBeanMethods = false)
@Profile("development & !production")
class DevelopmentAdminConfig {

    @Bean
    @Primary
    UserDetailsService developmentUsers(
            UserService users,
            PasswordEncoder encoder,
            @Value("${APP_AUTH_DEV_EMAIL:admin@example.com}") String email,
            @Value("${APP_AUTH_DEV_PASSWORD:change-me-local}") String password) {
        UserDetails admin = User.withUsername(email.strip().toLowerCase(java.util.Locale.ROOT))
                .password(encoder.encode(password))
                .roles("ADMIN", "USER")
                .build();
        return username -> {
            if (admin.getUsername().equalsIgnoreCase(username.strip())) {
                return admin;
            }
            return users.loadUserByUsername(username);
        };
    }
}
