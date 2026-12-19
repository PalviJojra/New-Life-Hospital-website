import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../../environments/environment';
import { ReportsPageComponent } from './reports-page.component';

describe('ReportsPageComponent (Spec 04)', () => {
  let httpMock: HttpTestingController;
  const apiBase = environment.apiBaseUrl.replace(/\/$/, '');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReportsPageComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('loads ETP years by default, switches to SMR, and resets selected year to latest', () => {
    const fixture = TestBed.createComponent(ReportsPageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.textContent).toContain('Loading published reports');

    httpMock.expectOne(`${apiBase}/api/v1/reports/years?type=ETP`).flush([2026, 2025]);
    httpMock.expectOne(`${apiBase}/api/v1/reports?type=ETP&year=2026`).flush([
      {
        id: 1,
        slug: 'etp-2026',
        reportType: 'ETP',
        year: 2026,
        title: 'Annual ETP Report 2026',
        description: 'Effluent treatment compliance summary.',
        publishedDate: '2026-03-15',
        file: { fileId: 11, fileName: 'etp-2026.pdf', fileType: 'pdf', fileSize: 2097152 },
      },
    ]);
    fixture.detectChanges();
    expect(el.textContent).toContain('Annual ETP Report 2026');

    const smrBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Self-Monitoring Report'),
    );
    smrBtn!.click();
    fixture.detectChanges();

    httpMock.expectOne(`${apiBase}/api/v1/reports/years?type=SMR`).flush([2025]);
    httpMock.expectOne(`${apiBase}/api/v1/reports?type=SMR&year=2025`).flush([]);
    fixture.detectChanges();

    expect(el.textContent).toContain('No published PDF reports are available');
  });

  it('renders error banner on failure and retries when Retry is clicked', () => {
    const fixture = TestBed.createComponent(ReportsPageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    httpMock
      .expectOne(`${apiBase}/api/v1/reports/years?type=ETP`)
      .flush('Server error', { status: 500, statusText: 'Internal Server Error' });
    fixture.detectChanges();

    expect(el.querySelector('[role="alert"]')?.textContent).toContain('Unable to load reports');

    const retryBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Retry'),
    );
    retryBtn!.click();
    fixture.detectChanges();

    httpMock.expectOne(`${apiBase}/api/v1/reports/years?type=ETP`).flush([]);
    fixture.detectChanges();
    expect(el.textContent).toContain('No published PDF reports are available');
  });
});
