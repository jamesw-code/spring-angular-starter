import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  template: `
    <section class="py-16">
      <h1 class="text-3xl font-semibold">Page not found</h1>
      <p class="mt-4 text-slate-600">Check the address or return to the home page.</p>
      <a routerLink="/" class="mt-6 inline-block font-semibold text-accent underline">Go home</a>
    </section>
  `,
})
export class NotFound {}
