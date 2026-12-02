import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Session } from './session';

@Component({
  imports: [RouterLink],
  selector: 'app-auth-page',
  templateUrl: './auth-page.html',
})
export class AuthPage {
  readonly registration = input(false);
  protected readonly signingIn = signal(false);
  protected readonly error = signal('');

  private readonly session = inject(Session);
  private readonly router = inject(Router);

  protected async submit(event: Event, email: string, password: HTMLInputElement) {
    event.preventDefault();
    if (this.registration() || this.signingIn()) {
      return;
    }

    this.error.set('');
    this.signingIn.set(true);
    try {
      await firstValueFrom(this.session.signIn(email, password.value));
      await this.router.navigateByUrl('/account');
    } catch (error) {
      this.error.set(error instanceof HttpErrorResponse && error.status === 401
        ? 'The email or password is incorrect.'
        : 'Sign-in is unavailable. Try again.');
    } finally {
      password.value = '';
      this.signingIn.set(false);
    }
  }
}
