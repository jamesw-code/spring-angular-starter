package starter.app.note;

import java.security.Principal;
import java.util.List;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notes")
class NoteController {
    private final NoteRepository notes;

    NoteController(NoteRepository notes) {
        this.notes = notes;
    }

    @GetMapping
    List<Note> list(Principal principal) {
        return notes.findByOwnerEmailOrderByIdDesc(principal.getName());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Note create(@Valid @RequestBody NewNote request, Principal principal) {
        return notes.saveAndFlush(new Note(principal.getName(), request.title().strip(), request.content()));
    }

    record NewNote(@NotBlank @Size(max = 120) String title,
                   @NotNull @Size(max = 4000) String content) {}

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ProblemDetail invalidNote() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST,
                "Enter a title of 1–120 characters and content of at most 4000 characters.");
    }
}
