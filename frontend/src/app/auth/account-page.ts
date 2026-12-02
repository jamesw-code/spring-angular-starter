import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { catchError, EMPTY, firstValueFrom } from 'rxjs';
import { Session } from './session';

@Component({
  selector: 'app-account-page',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './account-page.html',
})
export class AccountPage {
  protected readonly menuOpen = signal(false);
  private readonly session = inject(Session);
  private readonly router = inject(Router);
  protected readonly error = signal('');
  protected readonly signingOut = signal(false);
  readonly user = toSignal(this.session.currentUser().pipe(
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
