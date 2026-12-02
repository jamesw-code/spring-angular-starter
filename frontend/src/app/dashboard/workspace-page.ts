import { Component, effect, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AccountPage } from '../auth/account-page';
import { Admin } from './admin';
import { Notes } from './notes';

@Component({
  selector: 'app-workspace-page',
  imports: [Notes, Admin],
  templateUrl: './workspace-page.html',
})
export class WorkspacePage {
  readonly view = input<'dashboard' | 'notes' | 'admin'>('dashboard');
  protected readonly layout = inject(AccountPage);
  protected readonly creating = signal(false);
  private readonly router = inject(Router);

  constructor() {
    effect(() => {
      const user = this.layout.user();
      if (user && this.view() === 'admin' && !user.roles.includes('ADMIN')) {
        void this.router.navigateByUrl('/dashboard', { replaceUrl: true });
      }
    });
  }
}
