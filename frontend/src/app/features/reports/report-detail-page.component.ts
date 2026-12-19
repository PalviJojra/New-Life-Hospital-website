import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';
import { REPORT_TYPE_LABELS, ReportDto } from './report.models';
import { ReportService } from './report.service';

@Component({
  selector: 'app-report-detail-page',
  imports: [RouterLink, DatePipe],
  template: `
    <p><a routerLink="/reports">&larr; All Reports</a></p>

    @if (loading()) {
      <p class="card" aria-live="polite">Loading report…</p>
    } @else if (notFound()) {
      <section class="card">
        <h1>Report Not Found</h1>
        <p>The requested report is unavailable or has not been published.</p>
        <a class="btn btn-primary" routerLink="/reports">Browse Published Reports</a>
      </section>
    } @else if (errorMessage()) {
      <section class="card error-banner" role="alert">
        <p>{{ errorMessage() }}</p>
        <button type="button" class="btn btn-primary" (click)="load()">Retry</button>
      </section>
    } @else if (report(); as item) {
      <article class="card">
        <p class="muted">{{ typeLabels[item.reportType] }} &middot; {{ item.year }}</p>
        <h1>{{ item.title }}</h1>
        @if (item.description) {
          <p>{{ item.description }}</p>
        }
        <p class="muted">Published {{ item.publishedDate | date: 'mediumDate' }}</p>
        <p>
          <a
            class="btn btn-secondary"
            [href]="reportService.getDownloadUrl(item.id, item.file.fileId)"
          >
            Download PDF
          </a>
        </p>

        @if (previewSafeUrl(); as safeUrl) {
          <iframe
            class="pdf-frame"
            [src]="safeUrl"
            [title]="'PDF preview of ' + item.title"
          ></iframe>
        }
      </article>
    }
  `,
})
export class ReportDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  protected readonly reportService = inject(ReportService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly seo = inject(SeoService);

  protected readonly typeLabels = REPORT_TYPE_LABELS;
  protected readonly loading = signal<boolean>(true);
  protected readonly notFound = signal<boolean>(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly report = signal<ReportDto | null>(null);
  protected readonly previewSafeUrl = signal<SafeResourceUrl | null>(null);

  private slug = '';

  ngOnInit(): void {
    this.slug = this.route.snapshot.paramMap.get('slug') ?? '';
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.notFound.set(false);
    this.errorMessage.set(null);

    this.reportService.getReportBySlug(this.slug).subscribe({
      next: (item) => {
        this.report.set(item);
        const url = this.reportService.getPreviewUrl(item.id, item.file.fileId);
        this.previewSafeUrl.set(this.sanitizer.bypassSecurityTrustResourceUrl(url));
        this.loading.set(false);
        this.seo.update({
          title: item.title,
          description: item.description ?? `${item.title} (${item.year})`,
          path: `/reports/${item.slug}`,
        });
      },
      error: (err: { status?: number }) => {
        this.loading.set(false);
        if (err?.status === 404) {
          this.notFound.set(true);
        } else {
          this.errorMessage.set('Unable to load this report right now. Please try again.');
        }
      },
    });
  }
}
