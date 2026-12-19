# Spec 02 — Report Storage & Operator Runbook

**Source:** `HOSPITAL_WEBSITE_SOFTWARE_DESIGN.md` (Sections 10, 12, 15, 21)

## 1. Storage Layout

- **Provider:** Azure Blob Storage (Central India), private container `hospital-reports` (public access disabled).
- **Soft delete:** Enabled for 30 days on blobs.
- **Object key format:**
  ```
  reports/{type}/{year}/{reportId}/v{version}/report.pdf
  ```
  where `{type}` is lowercase (`etp` or `smr`).
- **Examples:**
  - `reports/etp/2025/12/v1/report.pdf`
  - `reports/smr/2025/15/v2/report.pdf`

## 2. `IReportFileStore` Port Contract

Defined in `Application`, implemented in `Infrastructure` (`AzureBlobReportFileStore`):

```csharp
public interface IReportFileStore
{
    Task<Stream?> OpenReadAsync(string storageReference, CancellationToken cancellationToken);
}
```

- Returns `null` if the blob does not exist (translated to `404` by `IReportService`).
- Uses Azure Managed Identity (`DefaultAzureCredential`) in hosted environments and Azurite / connection string only in local Development.
- Never returns SAS URLs or account keys to callers.

## 3. File Validation Rules (Phase 1 & Future Admin Portal)

- **Allowed type:** `pdf` only (`Content-Type: application/pdf`).
- **Magic bytes:** File must start with `%PDF-` (`25 50 44 46 2D`).
- **Max size:** `26,214,400` bytes (**25 MB**).
- **Display `FileName`:** Sanitized to letters, numbers, spaces, hyphens, and `.pdf` (max 260 chars). Example: `New Life Hospital ETP January 2025.pdf`.

## 4. Operator Runbook — Sumit (Role: Administrator)

Until the future admin portal is built, **Sumit (Administrator)** publishes, replaces, and unpublishes PDFs using the procedure below.

### 4.1 Publish a New Report

1. **Review the PDF** before uploading: confirm it is the intended ETP or SMR document and contains **no patient names, phone numbers, or other personal data**.
2. **Verify size & format:** Confirm the file is a `.pdf` and `<= 25 MB`.
3. **Create the `reports.Report` row** with `IsPublished = 0` to obtain its `Id` (for example `12`).
4. **Upload the PDF** to container `hospital-reports` at key:
   `reports/{type}/{year}/{reportId}/v1/report.pdf`
   with `Content-Type: application/pdf`.
5. **Insert the `reports.ReportFile` row** with `ReportId = 12`, `FileType = 'pdf'`, `StorageReference = 'reports/etp/2025/12/v1/report.pdf'`, `FileSize = <exact bytes>`, `Version = 1`, `IsCurrent = 1`.
6. **Publish:** Update `reports.Report` setting `IsPublished = 1`, `PublishedDate = SYSUTCDATETIME()`, `UpdatedDate = SYSUTCDATETIME()`.
7. **Verify:** Open `/reports` on the public site, select the type and year, confirm the PDF previews inline and downloads cleanly.

### 4.2 Replace an Existing PDF (Versioning)

1. Upload the new PDF to `reports/{type}/{year}/{reportId}/v{n+1}/report.pdf`.
2. In one SQL transaction:
   - Set `IsCurrent = 0` on the existing `ReportFile` row (`Version = n`).
   - Insert the new `ReportFile` row with `Version = n + 1`, `IsCurrent = 1`, updated `FileSize`, and new `StorageReference`.
   - Update `reports.Report.UpdatedDate = SYSUTCDATETIME()`.
3. Keep the previous blob (`v{n}`) for **90 days** for recovery before cleanup.
4. Verify the updated PDF on `/reports`.

### 4.3 Unpublish a Report

1. Update `reports.Report` setting `IsPublished = 0`, `UpdatedDate = SYSUTCDATETIME()`.
2. Confirm `/api/v1/reports/{slug}` and preview/download URLs immediately return `404`.

## 5. Acceptance Test Cases

1. Integration test against Azurite opens a stored PDF via `AzureBlobReportFileStore.OpenReadAsync` and streams exact bytes.
2. Missing blob key returns `null` without throwing an unhandled exception.
