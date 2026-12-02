import { HttpClient } from '@angular/common/http';
import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-admin',
  imports: [RouterLink],
  template: `
    <section aria-labelledby="admin-heading" class="rounded-2xl border border-emerald-950/10 bg-white p-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 id="admin-heading" class="text-xl font-semibold">Administration</h2>
        <span class="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-accent">Admin access</span>
      </div>
      @if (summary(); as result) {
        @if ('registeredUsers' in result) {
          <p class="mt-5 text-slate-600">Registered users</p>
          <p class="mt-2 text-6xl text-accent font-semibold">{{ result.registeredUsers }}</p>
        } @else {
          <p role="alert" class="mt-5 text-sm text-red-700">Could not load the administration summary.</p>
        }
      } @else {
        <p role="status" class="mt-5 text-slate-600">Loading summary…</p>
      }
      @if (preview()) {
        <a routerLink="/administration" class="mt-8 block border-t border-emerald-950/10 pt-5 font-semibold text-accent">Open administration →</a>
      }
    </section>
  `,
})
export class Admin {
  readonly preview = input(false);
  protected readonly summary = toSignal(inject(HttpClient)
    .get<{ registeredUsers: number }>(`${environment.apiBaseUrl}/admin/summary`)
    .pipe(catchError(() => of({ error: true }))));
}
