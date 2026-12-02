import { HttpClient } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';

interface Note {
  id: number;
  title: string;
  content: string;
}

@Component({
  selector: 'app-notes',
  imports: [RouterLink],
  templateUrl: './notes.html',
})
export class Notes {
  readonly preview = input(false);
  readonly creating = input(false);
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiBaseUrl;
  protected readonly notes = signal<Note[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal('');

  constructor() {
    void this.load();
  }

  private async load() {
    try {
      this.notes.set(await firstValueFrom(this.http.get<Note[]>(`${this.api}/notes`)));
    } catch {
      this.error.set('Could not load your notes. Refresh to try again.');
    } finally {
      this.loading.set(false);
    }
  }

  protected async create(event: Event, title: HTMLInputElement, content: HTMLTextAreaElement) {
    event.preventDefault();
    if (this.saving()) return;
    this.saving.set(true);
    this.error.set('');
    try {
      await firstValueFrom(this.http.get<void>(`${this.api}/csrf`));
      const note = await firstValueFrom(this.http.post<Note>(`${this.api}/notes`, {
        title: title.value, content: content.value,
      }));
      this.notes.update(notes => [note, ...notes]);
      title.value = '';
      content.value = '';
    } catch {
      this.error.set('Could not save your note. Check your input and try again.');
    } finally {
      this.saving.set(false);
    }
  }
}
