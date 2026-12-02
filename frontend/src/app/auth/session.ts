import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { switchMap } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class Session {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiBaseUrl;

  currentUser() {
    return this.http.get<{ email: string; roles: ('ADMIN' | 'USER')[] }>(`${this.api}/me`);
  }

  signIn(email: string, password: string) {
    const credentials = new HttpParams().set('email', email.trim()).set('password', password);
    return this.http.get<void>(`${this.api}/csrf`).pipe(
      switchMap(() => this.http.post<void>(`${this.api}/login`, credentials)),
    );
  }

  register(email: string, password: string) {
    return this.http.get<void>(`${this.api}/csrf`).pipe(
      switchMap(() => this.http.post<void>(`${this.api}/register`, { email: email.trim(), password })),
    );
  }

  signOut() {
    return this.http.get<void>(`${this.api}/csrf`).pipe(
      switchMap(() => this.http.post<void>(`${this.api}/logout`, null)),
    );
  }
}
