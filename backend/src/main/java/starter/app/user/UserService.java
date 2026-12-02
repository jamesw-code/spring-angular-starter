package starter.app.user;

import java.util.Locale;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {
    private final UserRepository users;
    private final PasswordEncoder encoder;

    public UserService(UserRepository users, PasswordEncoder encoder) {
        this.users = users;
        this.encoder = encoder;
    }

    static String normalize(String email) {
        return email.strip().toLowerCase(Locale.ROOT);
    }

    public void register(String email, String password) {
        users.saveAndFlush(new AppUser(normalize(email), encoder.encode(password)));
    }

    public UserDetails loadUserByUsername(String email) {
        AppUser user = users.findByEmail(normalize(email))
                .orElseThrow(() -> new UsernameNotFoundException("Invalid credentials"));
        return User.withUsername(user.email()).password(user.passwordHash()).roles(user.role() == Role.ADMIN ? new String[]{"ADMIN", "USER"} : new String[]{"USER"}).build();
    }
}
