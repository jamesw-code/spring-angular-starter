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

  await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/account'));
  http.expectOne({ method: 'GET', url: '/api/me' }).flush({ email: 'dev@example.test' });
  await harness.fixture.whenStable();
  expect(harness.routeNativeElement?.textContent).toContain('Signed in as dev@example.test');
});
