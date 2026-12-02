package starter.app.security;

import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration(proxyBeanMethods = false)
@Profile("development & !production")
class DevelopmentAdminConfig {

    @Bean
    ApplicationRunner seedDevelopmentAdmin(
            JdbcTemplate jdbc,
            PasswordEncoder encoder,
            @Value("${APP_AUTH_DEV_EMAIL:admin@example.com}") String email,
            @Value("${APP_AUTH_DEV_PASSWORD:change-me-local}") String password) {
        return args -> {
            String normalizedEmail = email.strip().toLowerCase(Locale.ROOT);
            if (normalizedEmail.isBlank() || password.isBlank()) {
                throw new IllegalStateException("Development admin email and password must be set");
            }
            Integer count = jdbc.queryForObject(
                    "SELECT COUNT(*) FROM app_users WHERE email = ?", Integer.class, normalizedEmail);
            if (count == 0) {
                try {
                    jdbc.update("INSERT INTO app_users (email, password_hash, role) VALUES (?, ?, ?)",
                            normalizedEmail, encoder.encode(password), "ADMIN");
                } catch (DuplicateKeyException concurrentCreation) {
                    // Another app instance created the same account.
                }
            }
            jdbc.update("UPDATE app_users SET role = 'ADMIN' WHERE email = ?", normalizedEmail);
        };
    }
}
