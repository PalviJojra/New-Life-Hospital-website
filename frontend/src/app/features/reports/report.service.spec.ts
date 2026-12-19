import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../../environments/environment';
import { ReportService } from './report.service';

describe('ReportService (Spec 04)', () => {
  let service: ReportService;
  let httpMock: HttpTestingController;
  const apiBase = environment.apiBaseUrl.replace(/\/$/, '');

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ReportService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('calls the exact query URLs for getYears, getReports, and getReportBySlug', () => {
    service.getYears('ETP').subscribe((years) => {
      expect(years).toEqual([2026, 2025]);
    });
    const yearsReq = httpMock.expectOne(`${apiBase}/api/v1/reports/years?type=ETP`);
    expect(yearsReq.request.method).toBe('GET');
    yearsReq.flush([2026, 2025]);

    service.getReports('SMR', 2026).subscribe((items) => {
      expect(items).toEqual([]);
    });
    const reportsReq = httpMock.expectOne(`${apiBase}/api/v1/reports?type=SMR&year=2026`);
    expect(reportsReq.request.method).toBe('GET');
    reportsReq.flush([]);

    service.getReportBySlug('etp-2026').subscribe((item) => {
      expect(item.slug).toBe('etp-2026');
    });
    const slugReq = httpMock.expectOne(`${apiBase}/api/v1/reports/etp-2026`);
    expect(slugReq.request.method).toBe('GET');
    slugReq.flush({
      id: 1,
      slug: 'etp-2026',
      reportType: 'ETP',
      year: 2026,
      title: 'ETP Report 2026',
      publishedDate: '2026-04-01',
      file: { fileId: 10, fileName: 'etp-2026.pdf', fileType: 'pdf', fileSize: 102400 },
    });
  });

  it('builds exact preview and download URLs', () => {
    expect(service.getPreviewUrl(4, 12)).toBe(`${apiBase}/api/v1/reports/4/files/12/preview`);
    expect(service.getDownloadUrl(4, 12)).toBe(`${apiBase}/api/v1/reports/4/files/12/download`);
  });
});
