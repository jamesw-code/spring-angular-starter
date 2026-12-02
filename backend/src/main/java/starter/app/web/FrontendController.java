package starter.app.web;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class FrontendController {

    @GetMapping({"/login", "/register", "/account", "/dashboard", "/notes", "/administration"})
    public String accountPage() {
        return "forward:/index.html";
    }
}
