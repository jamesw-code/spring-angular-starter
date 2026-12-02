import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home } from './home';

describe('Home', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('renders the title and fetches the backend status', async () => {
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const status = page.querySelector('[role="status"]');

    expect(page.querySelector('h1')?.textContent).toContain('Build your next app.');
    expect(status?.textContent).toContain('Checking');

    http.expectOne({ method: 'GET', url: '/api/status' }).flush({ status: 'UP' });
    await fixture.whenStable();
    expect(status?.textContent).toContain('UP');
  });

  it('shows when the backend status request fails', async () => {
    const fixture = TestBed.createComponent(Home);
    http.expectOne({ method: 'GET', url: '/api/status' }).flush(null, {
      status: 503,
      statusText: 'Service Unavailable',
    });

    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('[role="status"]')?.textContent).toContain('Unavailable');
  });
});
