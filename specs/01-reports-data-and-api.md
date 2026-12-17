# Spec 01 — Reports Data Model & Read API

**Source:** `HOSPITAL_WEBSITE_SOFTWARE_DESIGN.md` (Sections 10, 11, 13, 15, 20)

## 1. SQL Server Schema (`reports`)

All Phase 1 tables live in schema `reports`, mapped by `ReportsDbContext` using EF Core fluent configuration.

### 1.1 `reports.Report`

| Column | SQL Type | Nullability | Constraints / Defaults |
|---|---|---|---|
| `Id` | `int` | NOT NULL | PK, `IDENTITY(1,1)` |
| `ReportType` | `varchar(20)` | NOT NULL | `CHECK (ReportType IN ('ETP', 'SMR'))` |
| `Year` | `int` | NOT NULL | `CHECK (Year BETWEEN 1990 AND 2100)` |
| `Slug` | `nvarchar(200)` | NOT NULL | `UNIQUE`, lowercase hyphenated |
| `Title` | `nvarchar(300)` | NOT NULL | |
| `Description` | `nvarchar(max)` | NULL | |
| `PublishedDate` | `datetime2` | NULL | UTC; required when `IsPublished = 1` |
| `IsPublished` | `bit` | NOT NULL | `DEFAULT 0` |
| `CreatedDate` | `datetime2` | NOT NULL | UTC |
| `UpdatedDate` | `datetime2` | NOT NULL | UTC |

**Indexes:**
- `UX_Report_Slug` — Unique on `(Slug)`
- `IX_Report_Type_Year_Published` — Non-clustered on `(ReportType, Year DESC, IsPublished)`

### 1.2 `reports.ReportFile`

| Column | SQL Type | Nullability | Constraints / Defaults |
|---|---|---|---|
| `Id` | `int` | NOT NULL | PK, `IDENTITY(1,1)` |
| `ReportId` | `int` | NOT NULL | FK -> `reports.Report(Id)` (`ON DELETE RESTRICT`) |
| `FileName` | `nvarchar(260)` | NOT NULL | Sanitized download filename ending in `.pdf` |
| `FileType` | `varchar(10)` | NOT NULL | Phase 1: `CHECK (FileType IN ('pdf'))` |
| `StorageReference` | `nvarchar(500)` | NOT NULL | Private blob key; never exposed in public DTOs |
| `FileSize` | `bigint` | NOT NULL | `CHECK (FileSize > 0 AND FileSize <= 26214400)` (25 MB) |
| `ContentType` | `varchar(100)` | NOT NULL | `application/pdf` |
| `Version` | `int` | NOT NULL | `DEFAULT 1`, `CHECK (Version >= 1)` |
| `IsCurrent` | `bit` | NOT NULL | `DEFAULT 1` |
| `CreatedDate` | `datetime2` | NOT NULL | UTC |

**Indexes:**
- `IX_ReportFile_ReportId` — Non-clustered on `(ReportId)`
- `UX_ReportFile_ReportId_Current` — Unique filtered on `(ReportId) WHERE IsCurrent = 1`

## 2. Public REST API Contract

- **Base path:** `/api/v1`
- **Authentication:** Anonymous (`GET` only)
- **JSON casing:** `camelCase`
- **Errors:** RFC 9457 `application/problem+json` with `traceId` / correlation ID; never expose stack traces or `StorageReference`.
- **EF Core rule:** All read queries use `.AsNoTracking()` and filter `IsPublished == true` and `IsCurrent == true` inside `IReportService`.

### 2.1 `GET /api/v1/reports/years?type={type}`

Returns distinct years that have at least one published report with a current PDF file for the given type, sorted descending.

- **Query params:** `type` (required): `ETP` or `SMR` (case-insensitive input normalized to uppercase; anything else -> `400`).
- **200 OK:**
```json
[2026, 2025, 2024]
```
- **200 OK (no published reports):** `[]`
- **400 Bad Request:** Problem Details when `type` is missing or not `ETP`/`SMR`.

### 2.2 `GET /api/v1/reports?type={type}&year={year}`

Returns all published reports with a current PDF for the given `type` and `year`, ordered by `PublishedDate DESC, Id DESC`.

- **Query params:**
  - `type` (required): `ETP` or `SMR`
  - `year` (required): 4-digit integer in `1990..(CurrentUtcYear + 1)`
- **Caching:** `Cache-Control: public, max-age=300` (vary by `type`, `year`).
- **200 OK:**
```json
[
  {
    "id": 12,
    "slug": "etp-2025-january",
    "reportType": "ETP",
    "year": 2025,
    "title": "ETP Report — January 2025",
    "description": "Monthly effluent treatment plant compliance report.",
    "publishedDate": "2025-02-05T00:00:00Z",
    "file": {
      "fileId": 24,
      "fileName": "New Life Hospital ETP January 2025.pdf",
      "fileType": "pdf",
      "fileSize": 1842304
    }
  }
]
```
- **400 Bad Request:** Missing/invalid `type` or `year`.

### 2.3 `GET /api/v1/reports/{slug}`

Returns one published report and its current PDF summary.

- **Route validation:** `slug` matches `^[a-z0-9]+(?:-[a-z0-9]+)*$` (invalid -> `400`).
- **200 OK:** Single report DTO (same shape as item in 2.2).
- **404 Not Found:** Slug does not exist, `IsPublished == false`, or no current `pdf` file exists.

### 2.4 `GET /api/v1/reports/{id}/files/{fileId}/preview`

Streams the current PDF of a published report inline for browser `<iframe>` preview.

- **Checks:** `Report.Id == id`, `Report.IsPublished == true`, `ReportFile.Id == fileId`, `ReportFile.ReportId == id`, `ReportFile.IsCurrent == true`, `ReportFile.FileType == "pdf"`. Any failure -> `404`.
- **200 OK Headers:**
  - `Content-Type: application/pdf`
  - `Content-Length: <FileSize>`
  - `Content-Disposition: inline; filename="<FileName>"`
  - `Content-Security-Policy: frame-ancestors <Reports:FrameAncestors>`
  - `X-Content-Type-Options: nosniff`
  - `Cache-Control: private, max-age=300`
  - `ETag: "r{id}-f{fileId}-v{version}"`
- **Streaming:** Stream directly from `IReportFileStore` without buffering the full file in memory.

### 2.5 `GET /api/v1/reports/{id}/files/{fileId}/download`

Same eligibility checks and streaming as `preview`, except:
- `Content-Disposition: attachment; filename="<FileName>"`

### 2.6 `GET /health`

- **200 OK:** Process healthy and SQL Server reachable (`Healthy`).
- **503 Service Unavailable:** SQL Server unreachable (`Unhealthy`).
- Returns no personal data, connection strings, or stack traces.

## 3. Configuration Keys

| Key | Required | Example / Default |
|---|---|---|
| `ConnectionStrings:Reports` | Yes | SQL Server connection string |
| `Storage:ServiceUri` | Yes | `https://<account>.blob.core.windows.net` |
| `Storage:Container` | Yes | `hospital-reports` |
| `Cors:AllowedOrigins` | Yes | Array of allowed site origins (`GET` only) |
| `Reports:MaxFileSizeBytes` | Yes | `26214400` (25 MB) |
| `Reports:AllowedTypes` | Yes | `["pdf"]` |
| `Reports:FrameAncestors` | Yes | Public site origin for PDF iframe CSP |

Startup validation fails fast if required options are missing or invalid.

## 4. Acceptance Test Cases (xUnit + `WebApplicationFactory`)

1. `GET /api/v1/reports/years?type=ETP` returns only years with published reports that have a current PDF, newest first.
2. `GET /api/v1/reports/years` without `type` or with `type=INVALID` returns `400` Problem Details.
3. `GET /api/v1/reports?type=ETP&year=2025` returns multiple published PDFs for the same type and year; excludes `IsPublished = 0`.
4. `GET /api/v1/reports/{slug}` returns `404` for unpublished reports and `400` for malformed slugs.
5. Public report DTO JSON does **not** contain `storageReference`, container name, or version history.
6. `GET .../preview` returns `200`, `Content-Type: application/pdf`, `Content-Disposition: inline`, `ETag`, and `Content-Security-Policy: frame-ancestors ...`.
7. `GET .../download` returns `200` with `Content-Disposition: attachment`.
8. `preview` and `download` return `404` for unpublished reports, non-current (`IsCurrent = 0`) file versions, or mismatched `reportId`/`fileId`.
9. Filtered unique index rejects inserting a second `IsCurrent = 1` row for the same `ReportId`.
