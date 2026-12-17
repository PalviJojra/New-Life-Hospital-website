# Spec 04 — Reports UI & E2E

**Source:** `HOSPITAL_WEBSITE_SOFTWARE_DESIGN.md` (Sections 4, 9, 14, 15, 16, 20)

## 1. Report Types (Static Labels)

| Code | Public Label |
|---|---|
| `ETP` | Effluent Treatment Plant |
| `SMR` | Self-Monitoring Report |

## 2. `ReportService` Contract (`src/app/features/reports/`)

The only HTTP service in Phase 1. Base URL comes from environment config.

```ts
export type ReportType = 'ETP' | 'SMR';

export interface ReportFileSummary {
  fileId: number;
  fileName: string;
  fileType: 'pdf';
  fileSize: number;
}

export interface ReportDto {
  id: number;
  slug: string;
  reportType: ReportType;
  year: number;
  title: string;
  description?: string;
  publishedDate: string;
  file: ReportFileSummary;
}
```

Methods:
- `getYears(type: ReportType): Observable<number[]>` -> `GET /api/v1/reports/years?type={type}`
- `getReports(type: ReportType, year: number): Observable<ReportDto[]>` -> `GET /api/v1/reports?type={type}&year={year}`
- `getReportBySlug(slug: string): Observable<ReportDto>` -> `GET /api/v1/reports/{slug}`
- `getPreviewUrl(reportId: number, fileId: number): string` -> `{apiBase}/api/v1/reports/{reportId}/files/{fileId}/preview`
- `getDownloadUrl(reportId: number, fileId: number): string` -> `{apiBase}/api/v1/reports/{reportId}/files/{fileId}/download`

Components never build report URLs directly.

## 3. Page Behavior (`/reports` and `/reports/:slug`)

1. **Default state on `/reports`:** Select `ETP`, load published years, auto-select the latest year (index 0), and load its reports.
2. **Type switch:** Switching between `Effluent Treatment Plant` and `Self-Monitoring Report` reloads years for that type, selects the latest available year, and loads matching reports.
3. **Report cards:** Display report type label, title, description, published date, file size (formatted MB/KB), **Preview PDF** button, and **Download PDF** link.
4. **PDF Preview:** Selecting Preview renders a tall `<iframe>` pointing to `getPreviewUrl(...)` with a descriptive `title` attribute and a visible fallback Download link underneath.
5. **Direct link (`/reports/:slug`):** Loads `getReportBySlug(slug)` and opens its PDF preview + download actions directly; shows a branded not-found state on `404`.
6. **States:**
   - **Loading:** Accessible `aria-live="polite"` loading indicator while HTTP requests are in flight.
   - **Empty:** Clear message when no published PDFs exist for the selected type/year.
   - **Error:** Recoverable error banner with a **Retry** button; never displays raw server errors or stack traces.

## 4. Accessibility & Security

- WCAG 2.2 AA: keyboard-accessible type/year controls, visible focus rings, touch targets >= 44×44 px.
- Site CSP includes `frame-src <report-api-origin>` so the cross-origin PDF iframe loads on Azure Static Web Apps + App Service.

## 5. Acceptance & Playwright E2E Scenarios

### Angular Unit & Component Tests
1. `ReportService` calls the exact query URLs for `getYears`, `getReports`, and `getReportBySlug`.
2. Switching report type triggers a new `getYears` call and resets the selected year to the latest year returned.
3. Loading, empty (`[]`), and HTTP error states render their respective UI regions and Retry re-triggers the request.

### Playwright E2E Suite (against Staging)
1. Open `/` -> navigate to `/departments` and `/contact`; verify `Bari Brahmana, Jammu` and `+91 9419198038` are visible.
2. Open a doctor assigned to two departments; verify both department names appear.
3. Open `/reports`, select `Effluent Treatment Plant`, switch year, and verify report title and description render.
4. Click **Preview PDF** (verify iframe `src` returns HTTP `200` `application/pdf`) and verify **Download PDF** triggers a PDF download.
