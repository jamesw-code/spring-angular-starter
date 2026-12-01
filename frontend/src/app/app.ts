import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterOutlet } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { environment } from '../environments/environment';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('app');
  protected readonly backendStatus = toSignal(
    inject(HttpClient).get<{ status: string }>(`${environment.apiBaseUrl}/status`).pipe(
      map(({ status }) => status),
      catchError(() => of('Unavailable')),
    ),
    { initialValue: 'Checking…' },
  );
}
