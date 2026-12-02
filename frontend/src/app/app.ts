import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly router = inject(Router);

  protected get workspace() {
    return ['/dashboard', '/notes', '/administration', '/account'].includes(this.router.url.split('?')[0]);
  }
}
