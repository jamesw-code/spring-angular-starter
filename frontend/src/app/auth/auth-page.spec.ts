import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { routes } from '../app.routes';

beforeEach(() => {
  TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter(routes, withComponentInputBinding())],
  });
});

afterEach(() => TestBed.inject(HttpTestingController).verify());

it('switches between registration and sign-in when navigating', async () => {
  const harness = await RouterTestingHarness.create('/register');
  expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Create an account');
  expect(harness.routeNativeElement?.querySelector('#password')?.getAttribute('autocomplete')).toBe(
    'new-password',
  );

  await harness.navigateByUrl('/login');
  expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Sign in');
  expect(harness.routeNativeElement?.querySelector('#password')?.getAttribute('autocomplete')).toBe(
    'current-password',
  );
});

it('signs in and displays the current account', async () => {
  const harness = await RouterTestingHarness.create('/login');
  const http = TestBed.inject(HttpTestingController);
  const page = harness.routeNativeElement!;
  page.querySelector<HTMLInputElement>('#email')!.value = 'dev@example.test';
  page.querySelector<HTMLInputElement>('#password')!.value = 'test-password';
  page.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));

  http.expectOne({ method: 'GET', url: '/api/csrf' }).flush(null, {
    status: 204,
    statusText: 'No Content',
  });
  const login = http.expectOne({ method: 'POST', url: '/api/login' });
  expect(login.request.body.get('email')).toBe('dev@example.test');
  login.flush(null, { status: 204, statusText: 'No Content' });

  await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/dashboard'));
  http.expectOne({ method: 'GET', url: '/api/me' }).flush({ email: 'dev@example.test', roles: ['USER'] });
  await harness.fixture.whenStable();
  http.expectOne('/api/notes').flush([]);
  await harness.fixture.whenStable();
  expect(harness.routeNativeElement?.textContent).toContain('dev@example.test');
});

it('registers an account and returns to sign-in', async () => {
  const harness = await RouterTestingHarness.create('/register');
  const http = TestBed.inject(HttpTestingController);
  const page = harness.routeNativeElement!;
  page.querySelector<HTMLInputElement>('#email')!.value = 'new@example.test';
  page.querySelector<HTMLInputElement>('#password')!.value = 'new-test-password';
  page.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));

  http.expectOne('/api/csrf').flush(null, { status: 204, statusText: 'No Content' });
  const registration = http.expectOne({ method: 'POST', url: '/api/register' });
  expect(registration.request.body).toEqual({
    email: 'new@example.test',
    password: 'new-test-password',
  });
  registration.flush(null, { status: 201, statusText: 'Created' });

  await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/login'));
  await harness.fixture.whenStable();
  expect(harness.routeNativeElement?.textContent).toContain('Account created');
});

it.each([
  { roles: ['USER'], admin: false },
  { roles: ['ADMIN', 'USER'], admin: true },
])('shows the admin module only with ADMIN ($roles)', async ({ roles, admin }) => {
  const harness = await RouterTestingHarness.create('/dashboard');
  const http = TestBed.inject(HttpTestingController);
  http.expectOne('/api/me').flush({ email: 'member@example.test', roles });
  await harness.fixture.whenStable();
  http.expectOne('/api/notes').flush([]);
  if (admin) {
    http.expectOne('/api/admin/summary').flush({ registeredUsers: 3 });
  }
  await harness.fixture.whenStable();
  expect(harness.routeNativeElement?.textContent?.includes('Administration')).toBe(admin);
});

it('redirects a regular user away from administration', async () => {
  const harness = await RouterTestingHarness.create('/administration');
  const http = TestBed.inject(HttpTestingController);
  http.expectOne('/api/me').flush({ email: 'member@example.test', roles: ['USER'] });
  await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/dashboard'));
  await harness.fixture.whenStable();
  http.expectOne('/api/notes').flush([]);
  await harness.fixture.whenStable();
  expect(harness.routeNativeElement?.textContent).not.toContain('Administration');
});

it('opens the new-note form from the dashboard', async () => {
  const harness = await RouterTestingHarness.create('/dashboard');
  const http = TestBed.inject(HttpTestingController);
  http.expectOne('/api/me').flush({ email: 'member@example.test', roles: ['USER'] });
  await harness.fixture.whenStable();
  http.expectOne('/api/notes').flush([]);
  await harness.fixture.whenStable();
  expect(harness.routeNativeElement?.querySelector('#note-title')).toBeNull();
  const button = Array.from(harness.routeNativeElement!.querySelectorAll('button'))
    .find(button => button.textContent?.includes('New note'))!;
  button.click();
  await harness.fixture.whenStable();
  expect(harness.routeNativeElement?.querySelector('#note-title')).not.toBeNull();
});

it('shows the Angular not-found page for an unknown deep link', async () => {
  const harness = await RouterTestingHarness.create('/unknown/nested/page?filter=test');
  expect(harness.routeNativeElement?.textContent).toContain('Page not found');
});

it('keeps the workspace layout when navigating between child routes', async () => {
  const harness = await RouterTestingHarness.create('/dashboard');
  const http = TestBed.inject(HttpTestingController);
  http.expectOne('/api/me').flush({ email: 'member@example.test', roles: ['USER'] });
  await harness.fixture.whenStable();
  http.expectOne('/api/notes').flush([]);
  await harness.fixture.whenStable();
  const sidebar = harness.routeNativeElement?.querySelector('aside');

  await harness.navigateByUrl('/notes?page=2');
  http.expectOne('/api/notes').flush([]);
  await harness.fixture.whenStable();
  expect(harness.routeNativeElement?.querySelector('aside')).toBe(sidebar);
  expect(harness.routeNativeElement?.querySelector('#note-title')).not.toBeNull();
});

it('shows the public home page without the workspace sidebar', async () => {
  const harness = await RouterTestingHarness.create('/');
  const http = TestBed.inject(HttpTestingController);
  http.expectOne('/api/status').flush({ status: 'UP' });
  await harness.fixture.whenStable();
  expect(harness.routeNativeElement?.textContent).toContain('Build your next app.');
  expect(harness.routeNativeElement?.querySelector('aside')).toBeNull();
  http.expectNone('/api/me');
});
