import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { catchError, EMPTY, firstValueFrom, tap } from 'rxjs';
import { Notes } from '../dashboard/notes';
import { Admin } from '../dashboard/admin';
import { Session } from './session';

@Component({
  selector: 'app-account-page',
  imports: [Notes, Admin, RouterLink, RouterLinkActive],
  templateUrl: './account-page.html',
})
export class AccountPage {
  readonly view = input<'dashboard' | 'notes' | 'admin'>('dashboard');
  protected readonly menuOpen = signal(false);
  protected readonly creating = signal(false);
  private readonly session = inject(Session);
  private readonly router = inject(Router);
  protected readonly error = signal('');
  protected readonly signingOut = signal(false);
  protected readonly user = toSignal(this.session.currentUser().pipe(
    tap(account => {
      if (this.view() === 'admin' && !account.roles.includes('ADMIN')) {
        void this.router.navigateByUrl('/dashboard', { replaceUrl: true });
      }
    }),
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        void this.router.navigateByUrl('/login', { replaceUrl: true });
      } else {
        this.error.set('Could not load your account. Refresh to try again.');
      }
      return EMPTY;
    }),
  ));

  protected async signOut() {
    this.error.set('');
    this.signingOut.set(true);
    try {
      await firstValueFrom(this.session.signOut());
      await this.router.navigateByUrl('/login', { replaceUrl: true });
    } catch {
      this.error.set('Could not sign out. Try again.');
    } finally {
      this.signingOut.set(false);
    }
  }
}
