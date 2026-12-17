# Phase 1 — Spec-Driven Development Index

These specifications operationalize `HOSPITAL_WEBSITE_SOFTWARE_DESIGN.md` (commit `97240c2`) into implementable, testable contracts for Phase 1 of the **New Life Hospital** website.

## Scope Guardrails

- **In scope (Phase 1):** Static Angular public website for informational pages + dynamic ASP.NET Core Web API, SQL Server (`reports` schema), and private Azure Blob Storage for yearly **ETP** and **SMR** PDF reports.
- **Out of scope (Phase 1):** Admin portal UI/write endpoints, Excel reports, patient/customer history (Phase 2), database-backed informational content (ADR-8).

## Specifications

| # | Spec | Covers |
|---|---|---|
| 01 | [Reports Data Model & Read API](01-reports-data-and-api.md) | `reports.Report` & `reports.ReportFile` schema, indexes, EF Core rules, REST endpoints, DTOs, headers, Problem Details, API test cases |
| 02 | [Report Storage & Operator Runbook](02-report-storage-and-operator-runbook.md) | `hospital-reports` blob layout, `IReportFileStore` contract, 25 MB PDF validation, versioning, publish/replace/unpublish runbook for Sumit (Administrator) |
| 03 | [Static Content & Routes](03-static-content-and-routes.md) | TypeScript content models, confirmed hospital/contact data, Angular routes, SEO metadata, static photo assets, content-integrity tests |
| 04 | [Reports UI & E2E](04-reports-ui-and-e2e.md) | `/reports` and `/reports/:slug` behavior, `ReportService`, PDF iframe preview & download, loading/empty/error states, WCAG 2.2 AA, Playwright E2E suite |

## Implementation Order

1. **Skeleton & CI:** Angular workspace + `NewLifeHospital.Api` + `/health` + GitHub Actions PR checks.
2. **Spec 03:** Static content files, layouts, informational pages, photos, and content unit tests.
3. **Spec 01 & 02:** `reports` EF Core schema/migration, `IReportFileStore` (Azure Blob + fake/Azurite), `ReportsController`, and xUnit + `WebApplicationFactory` tests.
4. **Spec 04:** Angular `reports` feature, `ReportService`, PDF preview/download, prerendering, sitemap, and Playwright E2E tests.
