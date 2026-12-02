package starter.app.user;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

@RestController
public class RegistrationController {
    private final UserService users;

    public RegistrationController(UserService users) {
        this.users = users;
    }

    @PostMapping("/api/register")
    @ResponseStatus(HttpStatus.CREATED)
    void register(@Valid @RequestBody Registration request) {
        if (request.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72) {
            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Password must fit within 72 UTF-8 bytes.");
        }
        users.register(request.email(), request.password());
    }

    public record Registration(
            @NotBlank @Email @Size(max = 254) String email,
            @NotNull @Size(min = 12, max = 72) @Pattern(regexp = ".*\\S.*", flags = Pattern.Flag.DOTALL) String password) {}

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ProblemDetail invalidRegistration() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST,
                "Enter a valid email and a password between 12 and 72 characters.");
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ProblemDetail duplicateAccount() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,
                "An account with this email already exists.");
    }
}
