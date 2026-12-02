import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet],
  template: '<main class="mx-auto max-w-6xl px-5 sm:px-8"><router-outlet /></main>',
})
export class PublicLayout {}
