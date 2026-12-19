import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';
import { REPORT_TYPE_LABELS, ReportDto, ReportType } from './report.models';
import { ReportService } from './report.service';

@Component({
  selector: 'app-reports-page',
  imports: [RouterLink, DatePipe],
  template: `
    <h1>Compliance Reports</h1>
    <p class="lead">
      Browse and download yearly Effluent Treatment Plant (ETP) and Self-Monitoring Reports (SMR).
    </p>

    <div class="filter-bar" role="group" aria-label="Report type">
      @for (type of reportTypes; track type) {
        <button
          type="button"
          class="filter-btn"
          [class.is-active]="selectedType() === type"
          (click)="selectType(type)"
        >
          {{ typeLabels[type] }}
        </button>
      }
    </div>

    @if (years().length > 0) {
      <div class="filter-bar" role="group" aria-label="Report year">
        @for (year of years(); track year) {
          <button
            type="button"
            class="filter-btn"
            [class.is-active]="selectedYear() === year"
            (click)="selectYear(year)"
          >
            {{ year }}
          </button>
        }
      </div>
    }

    @if (loading()) {
      <p class="card" aria-live="polite">Loading published reports…</p>
    } @else if (errorMessage()) {
      <section class="card error-banner" role="alert">
        <p>{{ errorMessage() }}</p>
        <button type="button" class="btn btn-primary" (click)="reload()">Retry</button>
      </section>
    } @else if (reports().length === 0) {
      <p class="card">No published PDF reports are available for this selection yet.</p>
    } @else {
      <div class="stack">
        @for (report of reports(); track report.id) {
          <article class="card">
            <p class="muted">{{ typeLabels[report.reportType] }} &middot; {{ report.year }}</p>
            <h2>
              <a [routerLink]="['/reports', report.slug]">{{ report.title }}</a>
            </h2>
            @if (report.description) {
              <p>{{ report.description }}</p>
            }
            <p class="muted">
              Published {{ report.publishedDate | date: 'mediumDate' }} &middot;
              {{ formatFileSize(report.file.fileSize) }}
            </p>
            <div class="actions">
              <button
                type="button"
                class="btn btn-primary"
                (click)="openPreview(report)"
              >
                Preview PDF
              </button>
              <a
                class="btn btn-secondary"
                [href]="reportService.getDownloadUrl(report.id, report.file.fileId)"
              >
                Download PDF
              </a>
            </div>
          </article>
        }
      </div>
    }

    @if (previewReport(); as active) {
      <section class="section card">
        <h2>Preview: {{ active.title }}</h2>
        <iframe
          class="pdf-frame"
          [src]="previewSafeUrl()!"
          [title]="'PDF preview of ' + active.title"
        ></iframe>
        <p>
          If the preview does not load in your browser,
          <a [href]="reportService.getDownloadUrl(active.id, active.file.fileId)">
            download {{ active.file.fileName }}
          </a>.
        </p>
      </section>
    }
  `,
})
export class ReportsPageComponent implements OnInit {
  protected readonly reportService = inject(ReportService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly seo = inject(SeoService);

  protected readonly reportTypes: ReportType[] = ['ETP', 'SMR'];
  protected readonly typeLabels = REPORT_TYPE_LABELS;

  protected readonly selectedType = signal<ReportType>('ETP');
  protected readonly years = signal<number[]>([]);
  protected readonly selectedYear = signal<number | null>(null);
  protected readonly reports = signal<ReportDto[]>([]);
  protected readonly loading = signal<boolean>(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly previewReport = signal<ReportDto | null>(null);
  protected readonly previewSafeUrl = signal<SafeResourceUrl | null>(null);

  ngOnInit(): void {
    this.seo.update({
      title: 'Reports',
      description: 'Published yearly ETP and SMR compliance PDF reports for New Life Hospital.',
      path: '/reports',
    });
    this.loadYears('ETP');
  }

  protected selectType(type: ReportType): void {
    if (this.selectedType() === type) {
      return;
    }
    this.selectedType.set(type);
    this.previewReport.set(null);
    this.previewSafeUrl.set(null);
    this.loadYears(type);
  }

  protected selectYear(year: number): void {
    this.selectedYear.set(year);
    this.previewReport.set(null);
    this.previewSafeUrl.set(null);
    this.loadReports(this.selectedType(), year);
  }

  protected reload(): void {
    const year = this.selectedYear();
    if (year !== null) {
      this.loadReports(this.selectedType(), year);
    } else {
      this.loadYears(this.selectedType());
    }
  }

  protected openPreview(report: ReportDto): void {
    const url = this.reportService.getPreviewUrl(report.id, report.file.fileId);
    this.previewReport.set(report);
    this.previewSafeUrl.set(this.sanitizer.bypassSecurityTrustResourceUrl(url));
  }

  protected formatFileSize(bytes: number): string {
    if (bytes >= 1024 * 1024) {
      return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  private loadYears(type: ReportType): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.years.set([]);
    this.selectedYear.set(null);
    this.reports.set([]);

    this.reportService.getYears(type).subscribe({
      next: (years) => {
        this.years.set(years);
        if (years.length > 0) {
          this.selectedYear.set(years[0]);
          this.loadReports(type, years[0]);
        } else {
          this.loading.set(false);
        }
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Unable to load reports right now. Please try again.');
      },
    });
  }

  private loadReports(type: ReportType, year: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.reportService.getReports(type, year).subscribe({
      next: (items) => {
        this.reports.set(items);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Unable to load reports for the selected year. Please try again.');
      },
    });
  }
}
