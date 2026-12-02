import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { environment } from '../../environments/environment';

@Component({
  imports: [RouterLink],
  selector: 'app-home',
  templateUrl: './home.html',
})
export class Home {
  protected readonly backendStatus = toSignal(
    inject(HttpClient).get<{ status: string }>(`${environment.apiBaseUrl}/status`).pipe(
      map(({ status }) => status),
      catchError(() => of('Unavailable')),
    ),
    { initialValue: 'Checking…' },
  );
}
