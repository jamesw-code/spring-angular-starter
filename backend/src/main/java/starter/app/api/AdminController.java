package starter.app.api;

import org.springframework.web.bind.annotation.*;
import starter.app.user.UserRepository;

@RestController
class AdminController {
    private final UserRepository users;

    AdminController(UserRepository users) {
        this.users = users;
    }

    @GetMapping("/api/admin/summary")
    Summary summary() {
        return new Summary(users.count());
    }

    record Summary(long registeredUsers) {}
}
