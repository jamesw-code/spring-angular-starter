import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-admin',
  template: `
    <section aria-labelledby="admin-heading" class="rounded-2xl border border-emerald-950/10 bg-white p-6">
      <h2 id="admin-heading" class="text-2xl font-semibold">Administration</h2>
      @if (summary(); as result) {
        @if ('registeredUsers' in result) {
          <p class="mt-5 text-slate-600">Registered users</p>
          <p class="mt-2 text-4xl font-semibold">{{ result.registeredUsers }}</p>
        } @else {
          <p role="alert" class="mt-5 text-sm text-red-700">Could not load the administration summary.</p>
        }
      } @else {
        <p role="status" class="mt-5 text-slate-600">Loading summary…</p>
      }
    </section>
  `,
})
export class Admin {
  protected readonly summary = toSignal(inject(HttpClient)
    .get<{ registeredUsers: number }>(`${environment.apiBaseUrl}/admin/summary`)
    .pipe(catchError(() => of({ error: true }))));
}
