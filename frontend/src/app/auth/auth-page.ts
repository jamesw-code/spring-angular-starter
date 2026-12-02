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
  protected readonly registered = signal(inject(Router).currentNavigation()?.extras.state?.['registered'] === true);

  private readonly session = inject(Session);
  private readonly router = inject(Router);

  protected async submit(event: Event, email: string, password: HTMLInputElement) {
    event.preventDefault();
    if (this.signingIn()) {
      return;
    }

    this.error.set('');
    this.signingIn.set(true);
    try {
      if (this.registration()) {
        await firstValueFrom(this.session.register(email, password.value));
        await this.router.navigateByUrl('/login', { state: { registered: true } });
        return;
      }
      await firstValueFrom(this.session.signIn(email, password.value));
      await this.router.navigateByUrl('/dashboard');
    } catch (error) {
      if (this.registration()) {
        this.error.set(error instanceof HttpErrorResponse && error.status === 409
          ? 'An account with this email already exists.'
          : 'Could not create your account. Use a valid email and a password of 12–72 characters (up to 72 UTF-8 bytes).');
        return;
      }
      this.error.set(error instanceof HttpErrorResponse && error.status === 401
        ? 'The email or password is incorrect.'
        : 'Sign-in is unavailable. Try again.');
    } finally {
      password.value = '';
      this.signingIn.set(false);
    }
  }
}
