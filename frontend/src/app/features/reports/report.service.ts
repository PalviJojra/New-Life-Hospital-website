import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ReportDto, ReportType } from './report.models';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = environment.apiBaseUrl.replace(/\/$/, '');

  getYears(type: ReportType): Observable<number[]> {
    const params = new HttpParams().set('type', type);
    return this.http.get<number[]>(`${this.apiBase}/api/v1/reports/years`, { params });
  }

  getReports(type: ReportType, year: number): Observable<ReportDto[]> {
    const params = new HttpParams().set('type', type).set('year', String(year));
    return this.http.get<ReportDto[]>(`${this.apiBase}/api/v1/reports`, { params });
  }

  getReportBySlug(slug: string): Observable<ReportDto> {
    return this.http.get<ReportDto>(
      `${this.apiBase}/api/v1/reports/${encodeURIComponent(slug)}`,
    );
  }

  getPreviewUrl(reportId: number, fileId: number): string {
    return `${this.apiBase}/api/v1/reports/${reportId}/files/${fileId}/preview`;
  }

  getDownloadUrl(reportId: number, fileId: number): string {
    return `${this.apiBase}/api/v1/reports/${reportId}/files/${fileId}/download`;
  }
}
