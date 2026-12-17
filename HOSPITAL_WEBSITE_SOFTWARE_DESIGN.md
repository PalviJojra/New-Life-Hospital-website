# New Life Hospital — Software Design Document

| | |
|---|---|
| **Status** | Draft, product decisions recorded 17 December 2026 |
| **Date** | 17 December 2026 |
| **Scope** | Phase 1 static public website, plus the dynamic yearly ETP and SMR PDF reports. Phase 2 is architecture only. |
| **Repository** | New-Life-Hospital-website |

This document is the design baseline. It does not authorize implementation of an admin portal or customer history.

---

## 1. Executive Summary

New Life Hospital, Bari Brahmana, Jammu, needs a modern, responsive public website. Almost all of it is informational and changes rarely, so it is built as a **static site**: hospital profile, About, Vision, Mission, Leadership, Departments, Doctors, Services, Facilities, Patient Information, and Contact are typed content shipped inside the Angular application.

The only dynamic part in Phase 1 is the **yearly ETP and SMR PDF reports**. These are uploaded by the hospital administrator, so they live outside the application:

- **SQL Server** stores the report catalogue: type, year, title, description, publish state, and the storage reference.
- **Private object storage** stores the PDF files. Files stay out of the Angular app and out of Git.
- A small **ASP.NET Core Web API** serves only the report list, report metadata, and PDF preview and download.

Visitors can filter ETP and SMR reports by year, read the title and description, preview the PDF in the browser, and download it. Excel is deferred.

Phase 2 (registration, profile, visits, appointments, search) fits into a separate module and database schema behind authentication. Personal data for that phase is handled under India’s Digital Personal Data Protection Act, 2023, and is stored in an India Azure region. The public site and its anonymous report API stay as they are.

The hosting budget is the lowest practical cost. The MVP uses Azure free tiers in **Central India**: Static Web Apps for the site, App Service Free for the report API, the Azure SQL free offer, and a private Blob container. A custom domain is not available, so the site uses the host’s default address. Because the site is static, free-tier limits on the API affect only report preview and download, not the rest of the website.

---

## 2. Objectives & Scope

### Objectives

- Publish accurate hospital information on a fast, accessible, mobile-friendly static site.
- Publish ETP and SMR reports to the public as PDFs, managed by an administrator.
- Keep report files in external storage and report metadata in SQL Server.
- Leave a clear path for patient history without redesigning the public site.

### In scope — Phase 1

- Static public pages listed in Section 4.
- A read-only report API and a PDF preview and download flow.
- Data model and storage design for reports that a future staff portal can use.
- Environments, CI/CD, backup, logging, and the MVP test approach.

### Out of scope — Phase 1

- Admin portal (upload, replace, publish, unpublish, user management).
- Customer registration, profiles, history, visits, appointments, and search.
- Database-backed or self-service editing of informational content (see ADR-8).
- Online payments, telemedicine, live chat, enquiry forms, and a content-management product.
- Excel reports, parsing reports into tables, and clinical indicators in the database.
- Microservices, message buses, and a separate reporting warehouse.

### Assumptions

Confirmed with the hospital on 13 October and 17 December 2026, except where a row says otherwise.

| ID | Decision |
|---|---|
| A1 | The hospital is a single organisation, presented in English. |
| A2 | The public name is **New Life Hospital**. Address: NH 44, Anand Vihar, Bari Brahmana, Jammu, Jammu and Kashmir 181133, India. |
| A3 | Reports are a catalogue, not one file per year. Phase 1 types are **ETP** (Effluent Treatment Plant) and **SMR** (Self-Monitoring Report). Several PDFs may exist for the same type and year. |
| A4 | Reports are PDF documents. The database stores the catalogue and the storage key. It does not import report contents. Excel is out of Phase 1. |
| A5 | A doctor may work in more than one department. This is modelled in the static content, not in a database table. |
| A6 | Informational pages are **static content** shipped inside the Angular app: Home, About, Vision, Mission and Leadership, Departments, Doctors, Services, Facilities, Patient Information, and Contact. Only the yearly reports are dynamic. Departments, Doctors, Services, and Facilities are treated as informational pages. |
| A7 | Contact, location, and emergency details are static content, confirmed on 17 December 2026. Phones: +91 9906100631 and +91 9419198038. Email: palvijojra@gmail.com. Emergency: +91 9419198038. Address: NH 44, Anand Vihar, Bari Brahmana, Jammu, Jammu and Kashmir 181133. There is no enquiry form in Phase 1. |
| A8 | All hosted data stays in India. The Azure region is **Central India**, with South India only if a required service is unavailable there. |
| A9 | The report administrator is **Sumit**, role Administrator. Sumit uploads, publishes, and unpublishes the PDF reports. Until the staff portal exists, Sumit follows the operator procedure in Section 12. The portal is not part of Phase 1. |
| A10 | Phase 1 file type is PDF only. Confirmed maximum file size is **25 MB** per PDF. |
| A11 | A few hospital photos and doctor portraits are included. They are static image assets shipped with the site. There is no photo gallery. |
| A12 | Monthly hosting spend is kept as low as possible. The MVP uses free tiers and the default Azure hostname. A custom domain is not available. |
| A13 | Phase 2 personal data is in scope of India’s **Digital Personal Data Protection Act, 2023**. See Section 15. |
| A14 | Content changes to informational pages are made by a developer in a pull request and deployed. The hospital does not edit that content directly in Phase 1. |

---

## 3. Phase 1 / Phase 2

### Phase 1 — Static website and dynamic reports

- Informational pages are static Angular content, prerendered at build time, with no API call.
- The yearly ETP and SMR reports are the only data loaded from the API. The API exposes read endpoints only, and unpublished reports are invisible to them.

### Phase 2 — Customer history (design only)

Phase 2 adds a **patient module** in the same API process and the same SQL Server database, in a separate schema (`patient`). It does not change the report module or the static site.

Planned capabilities:

- Customer registration
- Customer profile
- History
- Visits
- Appointments
- Search and retrieval for authorized staff, and a limited view for the signed-in customer

Phase 2 requires authentication, authorization, audit, and a privacy review before any build. Those controls are extension points in this design. They are not built now.

### Why this split avoids a redesign

| Boundary | Phase 1 | Phase 2 addition |
|---|---|---|
| Code | `Reports` module in the API; static content in Angular | `Patient` module |
| Database | `reports` schema, two tables | `patient` schema and its own EF Core context |
| API | `/api/v1/reports...` anonymous reads | `/api/v1/patient/...` behind an authorization policy |
| Files | Report PDFs in `hospital-reports` | Patient documents in a separate container, never linked from public pages |
| Security | Public information | Personal data, with its own access rules |

Public DTOs never include patient fields. Public controllers never reference the patient context.

---

## 4. Functional Requirements

### Static public pages

Static pages are built from typed content files. They do not call the API.

| ID | Requirement |
|---|---|
| FR-1 | **Home** shows the hospital name, a short introduction, a few hospital photographs, links to departments, services, and reports, and the emergency phone number. |
| FR-2 | **About** shows the hospital story and the Jammu address. |
| FR-3 | **Vision, Mission & Leadership** shows vision, mission, and an ordered list of leaders. |
| FR-4 | **Departments** lists departments and a department detail page. The detail page lists doctors who practise in that department. |
| FR-5 | **Doctors** lists doctors, filters by department, and shows a doctor profile with every department that doctor belongs to. A portrait is shown when one was provided. |
| FR-6 | **Services** lists services and a service detail page. A service may be linked to a department. |
| FR-7 | **Facilities** lists facilities, optionally filtered by category. |
| FR-8 | **Patient Information** explains how to prepare for a visit, what to bring, and visiting guidance. |
| FR-9 | **Contact / Location / Emergency** shows the Jammu address, a map link, the phone numbers +91 9906100631 and +91 9419198038, the email palvijojra@gmail.com, and a clearly marked emergency number, +91 9419198038. |
| FR-10 | **Reports** is public and listed in the main navigation. It is the only dynamic section. |

### Reports

| ID | Requirement |
|---|---|
| FR-11 | The visitor chooses a report type (ETP or SMR) and a year. Years are listed with the latest first. |
| FR-12 | The visitor sees every published PDF for that type and year, not a single annual file. |
| FR-13 | Each report shows type, title, description, year, and published date. |
| FR-14 | The visitor can preview the PDF in the browser. |
| FR-15 | Excel upload, preview, and download are not part of Phase 1. |
| FR-16 | The visitor can download the original PDF. |
| FR-17 | A report has one current PDF. The page says when a type has no published PDF for that year. |
| FR-18 | Unpublished reports and replaced file versions are not shown or downloaded. |
| FR-19 | Preview or download failure shows a recoverable message and leaves the download action available when the file itself is valid. |

### Future staff capabilities (not implemented)

The data model supports upload, replace, publish, and unpublish. The staff UI and its write APIs are a later project. Phase 1 documents the operator procedure in Section 12.

---

## 5. Non-Functional Requirements

| ID | Requirement | Target |
|---|---|---|
| NFR-1 | Responsive layout | Usable at 320px width and on a desktop |
| NFR-2 | Accessibility | WCAG 2.2 Level AA for public pages |
| NFR-3 | Public page load | Main content visible within 3 seconds on a typical 4G connection for cached static assets |
| NFR-4 | Report API reads | Report list endpoints under 500 ms at the database for the expected catalogue size |
| NFR-5 | Report size | Maximum PDF size 25 MB (26,214,400 bytes) |
| NFR-6 | Report format | Phase 1 accepts PDF only |
| NFR-7 | Availability | Best effort on the free tiers chosen for this budget. No paid availability target until the hospital approves spend. |
| NFR-8 | Security | HTTPS everywhere; public and future patient data isolated |
| NFR-9 | Privacy | Phase 1 stores no patient medical data |
| NFR-10 | Maintainability | One API deployable, feature folders, typed static content, and a storage interface |
| NFR-11 | Recoverability | Database point-in-time restore, blob soft delete, and content recovered from Git |
| NFR-12 | SEO | Unique titles, descriptions, canonical URLs, sitemap, and prerendered pages with full content |

---

## 6. Technology Stack

| Layer | Choice |
|---|---|
| Frontend | Angular, TypeScript, standalone components, Angular Router, HttpClient (reports only), Reactive Forms (Phase 2 and any later form) |
| Static content | Typed TypeScript content files inside the Angular app |
| Backend | C#, ASP.NET Core Web API |
| Data access | Entity Framework Core |
| Database | Microsoft SQL Server (Azure SQL Database when hosted), report metadata only in Phase 1 |
| Report files | Private object storage (Azure Blob Storage for the recommended host) |
| Source control | GitHub |
| Development | Cursor IDE and Cursor Agent |
| CI | GitHub Actions |
| Tests | Angular TestBed; xUnit and `WebApplicationFactory` for the API; Playwright for a small end-to-end set |

Reactive Forms are part of the stack so Phase 2 registration and any later enquiry form use the same form approach. Phase 1 has no data-entry form.

Local development uses SQL Server Express or LocalDB, Azurite or a dev storage account, and the Angular dev server with a proxy to the API.

---

## 7. Architecture

### Overall architecture

Two deployable parts:

1. **Public static site** — Angular, prerendered for search engines, with all informational content inside the build.
2. **Report API** — ASP.NET Core, stateless, read-only in Phase 1, serving only reports and a health check.

SQL Server is the system of record for report metadata. Object storage is the system of record for report PDFs. The API is the only component that reads those bytes.

### Frontend / backend separation

- Angular owns layout, routing, static content, loading and error states, and the PDF viewer.
- The API owns report publish rules, storage keys, and file streaming.
- Angular never receives a storage account key, a permanent blob URL, or an object key.
- The site and the API are on different Azure hostnames. PDF preview therefore crosses origins, and the CSP and response headers in Section 15 allow it.

### Data flow

**Static pages**

1. The visitor opens a route.
2. The prerendered HTML is served from the static host. Angular hydrates it using the content bundled in the build.
3. No API call is made.

**Published report**

1. The visitor opens Reports and chooses ETP or SMR, then a year.
2. Angular calls the report list endpoint for that type and year.
3. The page sets an iframe to the preview URL. The API checks that the report is published and the PDF is current, then streams `application/pdf` inline.
4. Download uses a separate URL that returns the same bytes as an attachment.
5. If the report is missing, unpublished, or not a PDF, the API returns 404.

### Modular / layered architecture

One API project. Layers are folders, with a dependency rule:

| Folder | Responsibility | May depend on |
|---|---|---|
| `Api` | Controllers, HTTP, composition | Application |
| `Application` | Report use cases, DTOs, validation, storage port | Domain |
| `Domain` | Report entities and invariants | Nothing project-specific |
| `Infrastructure` | EF Core, blob storage, configuration binding | Application and Domain |

`Reports` is the only business module in Phase 1. `Patient` is reserved as an empty boundary for Phase 2: its own folders, schema, and DbContext when that phase starts.

This is a modular monolith. A second deployable service would add network, deployment, and operational cost without a scaling or team boundary that requires it.

### Architecture diagram

```mermaid
flowchart TB
  subgraph client [Public browser]
    UI[Angular site with static content]
  end

  subgraph staticHost [Static hosting]
    Pages[Prerendered pages, JS, photos]
  end

  subgraph apiHost [ASP.NET Core Report API]
    Controllers[Reports controller]
    Services[Report service]
    Db[Reports DbContext]
    Store[Report file store]
  end

  subgraph data [Data]
    SQL[(SQL Server reports schema)]
    Blob[Private report container]
  end

  Pages --> UI
  UI -->|HTTPS JSON and PDF streams| Controllers
  Controllers --> Services
  Services --> Db
  Services --> Store
  Db --> SQL
  Store --> Blob

  subgraph later [Phase 2 - not built]
    PatientApi[Patient module]
    PatientDb[(patient schema)]
    PatientApi --> PatientDb
  end

  Services -.->|no reference| PatientApi
```

---

## 8. Architecture Decisions

### ADR-1 — Angular public website

- **Status:** Accepted
- **Context:** The site is a multi-page public experience with in-browser PDF preview, mostly static content, and later authenticated flows.
- **Decision:** Build the public site with Angular and TypeScript, standalone components, the Angular Router, and HttpClient. Prerender every public route at build time so search engines receive full HTML. Add full server-side rendering only when the site moves to an always-on host and needs live data in the HTML (see ADR-7).
- **Consequences:** One frontend language. Prerendering covers SEO on free static hosting. Full SSR needs a Node process and is deferred.

### ADR-2 — ASP.NET Core Web API

- **Status:** Accepted
- **Context:** The client needs a JSON and file API for reports, and Phase 2 needs a place for authenticated patient use cases.
- **Decision:** Use one ASP.NET Core Web API with controller actions, EF Core, and built-in dependency injection, logging, configuration, and Problem Details.
- **Consequences:** The team stays on one backend stack. The API is stateless and can scale by adding instances later. Real-time features are not required.

### ADR-3 — SQL Server

- **Status:** Accepted
- **Context:** Report metadata needs a relational store with constraints, indexes, and backups. The chosen platform is Microsoft SQL Server.
- **Decision:** Use SQL Server as the only transactional database. Phase 1 holds report metadata only. Local development uses Express or LocalDB. Hosted environments use Azure SQL Database. Report bytes are not stored as `varbinary` in SQL.
- **Consequences:** Relational integrity is straightforward. The Azure SQL free grant is limited (Section 18). Patient data can use another schema in the same server later.

### ADR-4 — Modular monolith

- **Status:** Accepted
- **Context:** The system has two future audiences (public visitors and patients) and a small team. Microservices would split a low-traffic read API across networks and deploy pipelines.
- **Decision:** One API deployable, folder layers, and a `Reports` module. Phase 2 adds a `Patient` module and a second DbContext in the same host. Split a service out only if an independent scaling or compliance boundary appears.
- **Consequences:** Simple local development and one deployment. Discipline is required so report code never queries patient tables.

### ADR-5 — External report storage

- **Status:** Accepted
- **Context:** PDF reports do not belong in Git or in the Angular bundle. SQL should stay small and easy to back up.
- **Decision:** Store PDFs in a private object container. SQL stores metadata and a storage key (`StorageReference`). The API streams bytes after checking `IsPublished` and `IsCurrent`. An `IReportFileStore` port hides Azure Blob so a later move to S3-compatible storage is a configuration change.
- **Consequences:** Git stays small. Public users cannot guess file locations. The API must be available to preview or download. The hospital administrator needs a storage account and the publish procedure in Section 12 until the admin portal exists.

### ADR-6 — PDF viewing

- **Status:** Accepted, revised 13 October 2026
- **Context:** The hospital publishes ETP and SMR reports as PDFs. Excel is not required in this phase. Browsers display PDF natively.
- **Decision:** Stream the PDF with `Content-Type: application/pdf` and `Content-Disposition: inline`. Angular shows it in an iframe and always offers download. Phase 1 rejects every type other than `pdf`. The file table still has `FileType`, so an Excel file can be added in a later phase without a new table.
- **Consequences:** Preview matches the PDF. No spreadsheet library is required for Phase 1.

### ADR-7 — Hosting

- **Status:** Accepted for MVP, review before production launch
- **Context:** The stack is .NET and SQL Server. The hospital asked for the lowest possible monthly cost. No custom domain is available. The hospital is in Jammu, so the region is India. Most of the site is now static.
- **Decision:** Host the MVP on Azure free tiers in Central India: Static Web Apps Free for the static site, App Service Free (F1) for the report API, the Azure SQL free offer for report metadata, and a private Blob container for PDFs. Use the default Azure hostnames. Move to an always-on plan only after the hospital approves the spend.
- **Consequences:** One vendor and one India region. The report API can stop after its daily CPU quota, and the database can pause until the next month when the free allowance is used. Those limits affect only reports, because the rest of the site is static. The limits are spelled out in Section 18.

### ADR-8 — Informational content as static Angular content

- **Status:** Accepted, 17 December 2026
- **Context:** Vision, mission, leadership, departments, doctors, services, facilities, patient information, and contact details change rarely. The hospital does not need to edit them without a developer in Phase 1. Storing them in SQL would add tables, endpoints, seed data, and admin concerns before any admin portal exists.
- **Decision:** Keep all informational content as typed TypeScript content in the Angular app, with photographs as static assets. The content is versioned in Git and changed through pull requests. The API does not serve informational content. The Hospital, LeadershipMember, Department, Doctor, DoctorDepartment, Service, and Facility tables from earlier drafts are removed from Phase 1.
- **Consequences:**
  - Each doctor is one content entry with a list of department slugs. A doctor in two departments is one entry, so the many-to-many link is not stored in a database.
  - Every change to informational content needs a developer, a review, and a deploy.
  - The site is faster and simpler to host, and the API has fewer endpoints to secure and test.
  - Moving content to SQL or a headless CMS later is an isolated change, behind the same content types, when the hospital wants self-service editing.

---

## 9. Angular Architecture

### Feature-based structure

```
src/app/
  core/
    interceptors/        # API base URL, error mapping, loading counter (report API only)
    services/            # seo, global error
  content/
    models/              # typed content interfaces (Doctor, Department, Service, ...)
    hospital.content.ts
    leadership.content.ts
    departments.content.ts
    doctors.content.ts
    services.content.ts
    facilities.content.ts
    patient-information.content.ts
    contact.content.ts
  shared/
    components/          # header, footer, emergency bar, page header,
                         # error state, empty state, report viewer
    models/              # report DTO interfaces
  features/
    home/
    about/
    leadership/
    departments/
    doctors/
    services/
    facilities/
    patient-information/
    contact/
    reports/             # the only feature that calls the API
  app.config.ts
  app.routes.ts
```

Each feature folder contains its standalone components and a feature route file. Shared DTOs live in `shared/models` so the report feature stays aligned with the API.

### Standalone components

Every component, pipe, and directive is standalone. `app.config.ts` registers the router, HttpClient, and interceptors. Feature components import only what they render.

### Static content

- Content is typed TypeScript objects. Each doctor, department, service, and facility has a unique `slug`.
- A doctor entry lists `departmentSlugs`. The doctor list and each department page derive their members from those entries.
- Photographs are referenced by path to static assets. Each photograph has alternative text in its content entry.
- Content files are unit-tested for unique slugs, valid department references, and required fields.

### Routing and lazy loading

The root route file uses `loadComponent` or `loadChildren` for every feature so the initial bundle contains the shell, not every page. Suggested routes:

| URL | Feature |
|---|---|
| `/` | Home |
| `/about` | About |
| `/leadership` | Vision, mission, and leadership |
| `/departments` | Department list |
| `/departments/:slug` | Department detail |
| `/doctors` | Doctor list |
| `/doctors/:slug` | Doctor profile |
| `/services` | Service list |
| `/services/:slug` | Service detail |
| `/facilities` | Facility list |
| `/facilities/:slug` | Facility detail |
| `/patient-information` | Patient information |
| `/contact` | Contact, location, emergency |
| `/reports` | ETP and SMR list, latest year selected |
| `/reports/:slug` | One published PDF |

Unknown routes show a branded not-found page. Slugs are lowercase and hyphenated. Report slugs include the type and period, for example `etp-2025-january`.

### Shared components

- Header with the current page indicated, and a mobile menu.
- Footer with the Jammu address, phone +91 9906100631, email palvijojra@gmail.com, emergency number +91 9419198038, and a link to reports.
- Persistent emergency phone (+91 9419198038) on every page.
- Error state and empty state used by the reports feature.
- Report viewer used only by Reports: type and year selectors, title, description, PDF frame, and download.

### Services and models

- `ReportService` is the only HTTP service in Phase 1. It returns typed report models and builds preview and download URLs from the file id in the report DTO.
- Components do not build report URLs ad hoc.
- Static content is imported directly. Informational pages have no HTTP service and no request-level loading state.

### Error and loading handling

- An HTTP interceptor applies to the report API only. It increments a loading count and maps failures to a small user message (network, 404, 500).
- The reports feature shows a loading region while the list is in flight, an empty state when no report is published for that type and year, and an error state with a retry action.
- The report viewer treats PDF frame failure separately from “this report is not published.”
- Server error text and stack traces are not shown.

### Forms

Phase 1 has no data-entry form. When a form is added, it uses Reactive Forms, explicit labels, and inline validation messages.

---

## 10. ASP.NET Core Architecture

### Project shape

One project, `NewLifeHospital.Api`, with the folders in Section 7. `Program.cs` calls extension methods: `AddReportsModule`, `AddInfrastructure`, `AddWebDefaults`.

A second project is justified when the patient module arrives or when tests need a cleaner reference. It is not required to start.

### Controllers

Controllers are thin. They accept route and query values, call one service method, and return a DTO or a file stream.

| Controller | Role |
|---|---|
| `ReportsController` | Years, list, detail, preview, download |
| Health check | `GET /health`, mapped with the framework health checks |

There is no content controller and no admin controller in Phase 1.

### DTOs

Response DTOs are separate from entities. Public report DTOs include id, slug, report type, year, title, description, published date, and a file summary (`fileId`, `fileName`, `fileType`, `fileSize`). They omit `StorageReference`, container names, and version history.

### Services

`IReportService` holds the report use cases. It lists published years, lists published reports for a type and year, and returns a published current file as a stream plus content headers, or a not-found result. Controllers translate that result to HTTP.

`IReportFileStore` is the storage port. Its Azure Blob adapter is the only code that knows container and key layout.

### Entities

Entities `Report` and `ReportFile` live in the domain folder and match Section 11. Fluent configuration is preferred in Infrastructure so the domain stays free of storage details.

### EF Core and DbContext

`ReportsDbContext` maps only the `reports` schema. Public queries filter `IsPublished` and `IsCurrent` in the service, not in the controller. Read queries use `AsNoTracking`. Migrations live with the infrastructure folder and are applied per environment.

Phase 2 adds `PatientDbContext`. It is not created now.

### Validation

- Route years are four-digit integers in an allowed range (for example 1990 through next calendar year).
- The `type` query parameter is required on report list and year endpoints and must be `ETP` or `SMR`.
- Slugs match `^[a-z0-9]+(?:-[a-z0-9]+)*$`.
- File preview checks that the stored type is `pdf`, and that the current and published flags are set.
- Future uploads validate extension, content type, PDF magic bytes, and the 25 MB size before the file is written. That validator is specified now and implemented with the admin portal.

Data annotations or small guard clauses are enough. A validation library can wait until write APIs exist.

### Exception handling

A global exception handler returns [Problem Details](https://datatracker.ietf.org/doc/html/rfc9457):

| Situation | HTTP |
|---|---|
| Unknown route or unpublished report | 404 |
| Missing or invalid `type`, year, or slug | 400 |
| Unexpected failure | 500, with a correlation id |

The handler logs the exception. The client receives the correlation id and a general message.

### Logging

Use `ILogger<T>` with structured properties: request path, report id, year, and correlation id. Do not log storage keys at information level, and do not log file bytes. In Azure, send logs to Application Insights with a daily cap.

### Dependency injection

Register services as scoped. Register `ReportsDbContext` as scoped. Register the blob client as a singleton and the file-store adapter as scoped. Bind options (`Cors`, `Storage`, `Reports`) from configuration and validate them on startup.

### Configuration

| Key | Purpose |
|---|---|
| `ConnectionStrings:Reports` | SQL Server |
| `Storage:ServiceUri` | Blob endpoint |
| `Storage:Container` | Private container name, default `hospital-reports` |
| `Cors:AllowedOrigins` | The public site origin, allowed for `GET` only |
| `Reports:MaxFileSizeBytes` | 26214400 (25 MB) |
| `Reports:AllowedTypes` | `pdf` |
| `Reports:FrameAncestors` | The public site origin, sent as `frame-ancestors` on PDF responses |

Development uses user secrets or a local untracked settings file. Staging and production use environment variables or Azure App Configuration / Key Vault references. Secrets are not committed.

---

## 11. SQL Server Design

### Schema

All Phase 1 tables are in schema `reports`. Informational content is not in the database (ADR-8).

### Report

Several published PDFs may share a type and a year. `Year` is not unique.

| Column | Type | Notes |
|---|---|---|
| Id | int identity | Primary key |
| ReportType | varchar(20) | `ETP` or `SMR` |
| Year | int | Required |
| Slug | nvarchar(200) | Unique. Example: `etp-2025-january` |
| Title | nvarchar(300) | Required |
| Description | nvarchar(max) | |
| PublishedDate | datetime2 | Null until published |
| IsPublished | bit | Required, default 0 |
| CreatedDate | datetime2 | |
| UpdatedDate | datetime2 | |

`ETP` is shown as “Effluent Treatment Plant”. `SMR` is shown as “Self-Monitoring Report”. These labels are static content in Angular. The stored code remains `SMR`.

### ReportFile

Phase 1 stores one current PDF per report. `FileType` remains so a later Excel file does not need a new table.

| Column | Type | Notes |
|---|---|---|
| Id | int identity | Primary key |
| ReportId | int | FK to Report |
| FileName | nvarchar(260) | Download name |
| FileType | varchar(10) | Phase 1: `pdf` only |
| StorageReference | nvarchar(500) | Object key, not a public URL |
| FileSize | bigint | Bytes. Reject above 26,214,400 when uploads exist |
| ContentType | varchar(100) | `application/pdf` |
| Version | int | Starts at 1 |
| IsCurrent | bit | One current PDF per report |
| CreatedDate | datetime2 | |

`UpdatedDate` on the parent changes when a file is replaced or the report is published.

### Relationships

- Report **1 — many** ReportFile.

### Indexes

| Table | Index |
|---|---|
| Report | Unique `Slug`; `(ReportType, Year DESC, IsPublished)` |
| ReportFile | `ReportId`; unique filtered `ReportId` where `IsCurrent = 1` |

### ER diagram

```mermaid
erDiagram
  REPORT ||--|{ REPORT_FILE : stores

  REPORT {
    int Id
    string ReportType
    int Year
    string Slug
    string Title
    bool IsPublished
  }
  REPORT_FILE {
    int Id
    int ReportId
    string FileName
    string FileType
    string StorageReference
    long FileSize
    int Version
    bool IsCurrent
  }
```

### Removed from Phase 1

These tables appeared in earlier drafts and are removed by ADR-8: `Hospital`, `LeadershipMember`, `Department`, `Doctor`, `DoctorDepartment`, `Service`, and `Facility`. They return only if a content phase with self-service editing is approved.

### Phase 2 tables (not created now)

Schema `patient`, owned by `PatientDbContext`:

- `Customer` — registration id, name, contact, date of birth
- `CustomerProfile` — extended demographics
- `Visit` — date, department, reason, status
- `Appointment` — customer, doctor or department, start, status

No foreign keys from `reports` to `patient`. A later optional link can be a plain identifier, resolved in the application, if both modules must stay independently deployable as schemas.

---

## 12. Report Storage & Viewing

### Storage structure

Private container: `hospital-reports`.

Object key:

```
reports/{type}/{year}/{reportId}/v{version}/report.pdf
```

Example:

```
reports/etp/2025/12/v1/report.pdf
reports/smr/2025/12/v2/report.pdf
```

The container has no public access. Blob soft delete is enabled for 30 days.

Hospital and doctor photographs are not stored here. They are static image assets in the Angular build, which avoids a second storage cost and a photo-upload feature.

### File naming convention

| Name | Rule |
|---|---|
| Object key | Generated by the API. The original filename is not used as the key. |
| `FileName` | The download name shown to visitors, sanitized: letters, numbers, spaces, hyphens, and `.pdf`. Example: `New Life Hospital ETP January 2025.pdf`. |
| `FileType` | `pdf`, decided from content, not from the extension alone, once uploads exist. |

### Metadata

SQL holds every field a visitor or a future editor needs except the bytes: type, year, title, description, file name, file type, size, storage key, version, current flag, published flag, and dates. Replacing a file updates the parent `UpdatedDate`.

### Upload and retrieval flow (staff portal later; administrator procedure now)

Future portal, used by the hospital administrator:

1. The administrator sends the type (`ETP` or `SMR`), year, title, description, and PDF.
2. The API validates size (25 MB), extension, and PDF magic bytes.
3. The API writes a new object key and a file row with `IsCurrent = 1`.
4. The report stays unpublished until a publish action sets `IsPublished` and `PublishedDate`.
5. Public GET endpoints then return it.

Until that portal exists, the report administrator, Sumit (role Administrator):

1. Uploads the PDF to the key pattern above with a private tool.
2. Inserts or updates the report and file rows, including `ReportType`.
3. Sets `IsPublished` only after opening the PDF and confirming it is the public document.

### Preview and download flow

1. The visitor chooses a type and year. Angular calls the report list for that type and year.
2. The visitor chooses View or Download on one PDF.
3. The API loads the current file row, checks the parent is published, opens the object, and streams it.
4. Preview response: `Content-Disposition: inline` and `frame-ancestors` set to the public site origin.
5. Download response: `Content-Disposition: attachment` and the display `FileName`.
6. The PDF iframe points at the preview URL.

Cache headers for published files: `private, max-age=300`, plus an `ETag` from report id, file id, and version. Unpublished checks must run on every request, so these responses are not cached on a public CDN in Phase 1.

### Replacement and versioning

1. Write `v{n+1}` to storage.
2. Insert a new file row with `IsCurrent = 1` and increment `Version`.
3. Set the previous row to `IsCurrent = 0`.
4. Leave the previous object in place for 90 days, then delete it by a lifecycle rule or by an administrator job.
5. Publishing state does not change because a file was replaced. If the report was already public, the new current PDF is the one visitors see. Replacement of a published report should be checked immediately.

The unique filtered index guarantees one current PDF per report.

### Backup and recovery

- Blob soft delete restores an accidental overwrite or delete within 30 days.
- Previous version rows in SQL identify the key to restore.
- SQL point-in-time restore recovers metadata. After a database restore, confirm each current `StorageReference` still exists in the container.
- Git is the backup for the application and for all static content, including photographs. It is not the backup for report PDFs.

---

## 13. API Design

Base path: `/api/v1`. JSON uses camelCase. Errors use Problem Details. All endpoints are anonymous and return only published data.

There is no content API. Informational pages are static (ADR-8).

### Reports

| Method | Endpoint | Purpose | Response |
|---|---|---|---|
| GET | `/api/v1/reports/years?type={type}` | Published years for that type, latest first. `type` is required: `ETP` or `SMR` | 200 array of years, or 400 |
| GET | `/api/v1/reports?type={type}&year={year}` | Published reports for that type and year. Both parameters are required | 200 array, which may be empty, or 400 |
| GET | `/api/v1/reports/{slug}` | One published report and its current PDF | 200 or 404 |
| GET | `/api/v1/reports/{id}/files/{fileId}/preview` | Inline PDF stream for a current file on a published report | 200 file, or 404 |
| GET | `/api/v1/reports/{id}/files/{fileId}/download` | Attachment stream of the same PDF | 200 file, or 404 |

File responses set `Content-Type`, `Content-Length`, `Content-Disposition`, and `frame-ancestors` for the site origin. They do not return JSON.

### Health

| Method | Endpoint | Purpose | Response |
|---|---|---|---|
| GET | `/health` | Process and SQL connectivity | 200 or 503, with no personal data |

### Future write API (not implemented)

These routes are reserved for the staff portal and will require an authorization policy:

- `POST /api/v1/admin/reports`
- `PUT /api/v1/admin/reports/{id}`
- `POST /api/v1/admin/reports/{id}/files`
- `PATCH /api/v1/admin/reports/{id}/publish`
- `PATCH /api/v1/admin/reports/{id}/unpublish`

They are not part of the Phase 1 build.

---

## 14. UI/UX Structure

### Layout

- Skip link, header, main, footer.
- Header: hospital name, navigation, emergency phone.
- Mobile: the same links in a button-controlled menu.
- Footer: Jammu address, phone +91 9906100631, email palvijojra@gmail.com, emergency number +91 9419198038, link to reports.

### Page pattern

Each content page has one `h1`, a short introduction, then the list or article. Detail pages link back to their list. Cards link to detail routes and are not the only place the information exists.

### Reports

1. Type selector labelled Effluent Treatment Plant and Self-Monitoring Report, then a year selector. The latest year with a published PDF is selected by default.
2. A list of matching reports: title, description, and published date.
3. Preview and Download for the current PDF.
4. Preview region under the actions: the PDF in a tall iframe, with a text alternative (the download link).
5. When the type and year have no published PDF, the page says so.

### Photos

Home and About show a few hospital photographs. A doctor card shows a portrait only when the content entry has one. There is no album, lightbox, or photo-management page.

### Visual design

Use a calm healthcare palette, large body text, and visible focus. Decorative images have empty alternative text. Informative images, including leader and doctor photos, have names in the alternative text. The emergency number uses text, not color alone.

Patient Information is a simple article with headings for each topic (arrival, documents, visiting, emergency). It is not a patient portal.

---

## 15. Security

### Public information and future patient data

| | Phase 1 public site | Phase 2 patient module |
|---|---|---|
| Examples | Static pages, published ETP and SMR PDFs | Identity, visits, appointments, clinical history |
| Who can read | Anyone | The customer, and authorized staff |
| API | Anonymous GET for reports only | Authenticated, authorized |
| Storage | Static build for pages; `hospital-reports` container for PDFs, India region | A separate private container in the same India region, never linked from the public site |
| Database | `reports` schema | `patient` schema |
| Logging | Page and report ids | No clinical notes in application logs |

Static content is changed only through reviewed pull requests and deployed by the pipeline (ADR-8).

A published ETP or SMR PDF is a public document. The administrator reviews it before `IsPublished` is set. The review checks that the PDF does not contain patient identities or other personal data.

### Privacy law for Phase 2

Phase 2 will process digital personal data of people in India, for a hospital in Jammu. The governing statute is the **Digital Personal Data Protection Act, 2023**, together with the DPDP Rules as they apply when that module is built.

Related duties that the Phase 2 design must also respect, without turning Phase 1 into a compliance project:

- The Information Technology Act, 2000.
- Confidentiality duties that apply to registered medical practitioners and clinical records.
- Biomedical waste and pollution-control rules if a future feature stores those operational records. Publishing an ETP PDF on this website is a choice by the hospital. This design does not treat website publication as a pollution-board filing.

Design consequences, already reflected above:

- Phase 1 tables and anonymous APIs contain no patient personal data.
- Phase 2 data and files stay in the Central India region.
- Phase 2 is not built until consent, purpose limitation, retention, and access rules are written down.
- This section classifies the architecture. It is not a legal opinion.

The DPDP Act allows the Central Government to restrict transfers to particular countries. This MVP avoids that question by keeping the database and report files in India.

### Controls for Phase 1

| Topic | Design |
|---|---|
| HTTPS | Enforced by the host. HSTS in production. The API redirects HTTP to HTTPS. |
| API security | Read-only report API. Write routes are not deployed. |
| Site headers | Restrictive content security policy on the site, including `frame-src` for the report API origin so the PDF iframe loads. `X-Content-Type-Options: nosniff` and a strict referrer policy. |
| PDF framing | PDF responses send `frame-ancestors` for the public site origin only, so other sites cannot embed the files. |
| CORS | Allow only the public site origin. Allow `GET`. Do not use a wildcard origin. |
| Input validation | `type`, year, slugs, and ids are validated before queries. |
| File type | Preview and download trust the stored type. Future uploads accept PDF only, check the PDF signature, and reject other types. |
| File size | 25 MB maximum per PDF. Streams are not buffered entirely in memory. |
| Secure storage | Private container. No account keys in the browser, Git, or DTOs. The API uses a managed identity in Azure. |
| Secrets | User secrets locally. GitHub Actions secrets and Azure configuration in hosted environments. `.gitignore` covers app settings secrets and storage keys. |
| Rate limiting | A fixed limit on file preview and download endpoints to reduce bulk scraping of large files. |
| Dependency and platform | Keep Angular, ASP.NET, and EF Core on supported versions. |

### Future authentication and authorization

- Staff portal: ASP.NET Core authentication with a `StaffPublisher` policy on `/api/v1/admin`.
- Patient module: a separate policy and, if required by the identity provider, a separate scheme. A staff role does not imply access to every patient record.
- Cookie or token choice can wait until the first authenticated feature is designed. The public site remains anonymous.

---

## 16. SEO & Accessibility

### SEO metadata

Each route sets a unique title and meta description through one SEO service: `New Life Hospital | {Page}`. Department, doctor, service, and facility pages use the entity name from their content entry. Report pages use the report title. Canonical URLs use the production host and the clean paths in Section 9.

Open Graph title and description match the page so shared links show the hospital name and the page, not a blank shell.

### Clean URLs

Human-readable slugs and years. No file extensions and no storage keys in the path.

### Sitemap and robots.txt

- `robots.txt` allows the public site and points at the sitemap.
- `sitemap.xml` lists the static routes, the department, doctor, service, and facility slugs from the content files, and the published report slugs.
- The build fetches published report slugs from the API. If the API is unavailable during the build, the previous report entries are kept and the build does not fail.

### Rendering recommendation

Prerender every public route during `ng build`. Because informational content is bundled, the first HTML already contains the full text, headings, and metadata for those pages. The reports page prerenders its shell, and the browser loads the report list.

Move to Angular SSR (a Node server) only when report pages must be fully rendered for search, and the site is on an always-on host that can run the Node process.

Azure Static Web Apps Free serves the prerendered static build. It is not the host for a long-running Angular SSR server.

### Accessibility

Target WCAG 2.2 AA:

- Semantic headings and landmarks.
- Keyboard access for the menu, type and year selectors, and download links.
- Visible focus and contrast that meets AA.
- PDF iframe has a title and a download alternative.
- Emergency information is text in the header and footer.

### Responsive design

Layout is mobile-first. Navigation collapses. The PDF preview stacks under the actions and uses the full content width. Touch targets are at least 44 by 44 pixels for primary actions.

---

## 17. Performance

| Area | Approach |
|---|---|
| Static pages | Prerendered HTML and content bundled in the Angular build. The static host’s CDN serves pages, scripts, styles, and photographs. |
| Lazy loading | Each feature route loads its own bundle. |
| Images | A few hospital and doctor photographs are compressed before they are added as assets. They use width and height. Below-the-fold images load lazily. |
| Report API | `AsNoTracking`, projection to DTOs, indexes in Section 11. No PDF bytes in JSON. |
| Report metadata | Report list responses are cached for 5 minutes. Cache keys vary by type and year. |
| PDF streams | ETag and a short private max-age. PDFs stay on the API because every request rechecks `IsPublished`. |

---

## 18. Hosting & Deployment

Prices and quotas change. Confirm them in the provider’s portal before creating resources. Figures below are from Microsoft Learn and Cloudflare’s pricing pages as checked on 6 October 2026.

### Options considered

| Component | Option | Fit | Free-tier limitation |
|---|---|---|---|
| Static site | **Azure Static Web Apps Free** | Best default. SSL, default hostname, GitHub deploy | Hobby use, no SLA. 100 GB bandwidth per subscription per month; overage is not served. 2 custom domains per app. 250 MB per environment, 500 MB total. Preview environments: 3. |
| Static site | Cloudflare Pages or GitHub Pages | Strong static hosting | Another vendor or weaker GitHub Pages integration. Still needs a separate host for the .NET API. |
| Report API | **App Service Free F1** | Development and MVP demonstration | Shared compute, **60 CPU minutes per day**, 1 GB RAM, 1 GB storage, about 165 MB outbound per day. No SLA. Microsoft does not support this plan for production. |
| Report API | **App Service Basic** | Production recommendation | Paid always-on plan. Confirm the current monthly price. Smallest dedicated tier is enough for this read API. |
| Report API | Render / Railway free | Weak fit | Sleep and cold starts. Report downloads should not depend on that. |
| SQL Server | **Azure SQL free offer** | Development and very low traffic | Per database, per month: **100,000 vCore seconds**, **32 GB** data, **32 GB** backup. Unused seconds do not roll over. If auto-pause is selected, the database **stays offline until next month** after the allowance is used. Point-in-time restore on that option is **7 days**, backup storage is locally redundant, and long-term retention is unavailable. 100,000 vCore seconds is roughly 28 hours at 1 vCore of awake time. |
| SQL Server | Azure SQL serverless with billing past the free grant | Production recommendation | Still uses the free allowance, then charges. Stays online. |
| Files | **Azure Blob** | Best default with the rest of Azure | No meaningful perpetual free tier. A handful of PDFs cost very little on the hot tier. The 12-month Azure free account includes a limited blob allowance; confirm at sign-up. |
| Files | Cloudflare R2 | Lowest cost if a second vendor is acceptable | **10 GB-month**, 1 million write/list operations, 10 million reads, egress free. The API would use the S3-compatible adapter. |

### Recommended MVP

| Environment | Static site | Report API | SQL | Files |
|---|---|---|---|---|
| Development | Local `ng serve` | Local Kestrel | SQL Server Express or LocalDB | Azurite or a dev container |
| Staging and production | Static Web Apps Free, default hostname | App Service F1 | Azure SQL free offer, auto-pause understood | Private blob container in Central India |

**Recommendation:** stay on this free combination for the MVP. The hospital has asked for the lowest cost, and no custom domain is ready. Accept these limits in exchange:

- Static Web Apps Free has no SLA. If the site exceeds 100 GB bandwidth in a month, Azure stops serving it. Two custom domains are allowed later, but none is used now.
- App Service F1 is shared compute, **60 CPU minutes per day**, 1 GB RAM, and about 165 MB outbound per day. Microsoft does not support this plan for production workloads. The report API can stop until the next day. The rest of the site stays up, but report preview and download stop with it.
- The Azure SQL free offer gives **100,000 vCore seconds**, **32 GB** data, and **32 GB** backup per database per month. That is roughly 28 hours at 1 vCore of awake time. With auto-pause selected, the database stays offline until the next month after the allowance is used. Only report metadata is affected. Point-in-time restore on that option is 7 days.
- Blob storage for a handful of PDFs may cost a small amount once any introductory allowance ends. It is still the cheap part of the bill.

Paid always-on App Service and SQL that stays online remain the path when the hospital wants reports available every day. They are not part of this MVP.

Region: **Central India**. South India is the fallback only if a required service is missing in Central India. Phase 2 personal data uses the same region.

### Environments

| Name | Purpose | Data |
|---|---|---|
| Development | Individual machines | Synthetic content and sample PDFs |
| Staging | Release candidate | Copy of the content as committed, and sample PDFs, no patient data |
| Production | Public site | Live content and published PDFs |

Configuration differs by environment variables. Connection strings and storage endpoints are never copied into Angular.

### GitHub

The repository holds the Angular app with its static content, the report API, infrastructure notes, and this design. It does not hold report PDFs, database backups, or secrets. Main is releasable. Work happens on short-lived branches and pull requests.

---

## 19. CI/CD

GitHub Actions, with GitHub Environments for staging and production.

| Trigger | Pipeline |
|---|---|
| Pull request | Restore, build, and test the API. Build and unit-test Angular, including content validation. Fail the check on test failure. |
| Branch `develop` | Deploy to staging after the same checks. |
| Branch `main` | Deploy to production after the same checks, with a required review on the production environment. |

Deployment:

- Angular prerendered build output to Static Web Apps. Informational content changes are deployed this way.
- API publish output to App Service.
- EF Core migrations for the `reports` schema run as a controlled step against the target database, not on every developer machine against production.

Secrets live in GitHub Environments: publish profiles or a federated Azure login, and the migration connection string. Fork pull requests do not receive those secrets.

---

## 20. Testing

### Angular

- Unit tests for the report type and year selection, and the SEO title helper.
- Content tests: unique slugs, valid `departmentSlugs` references, required fields, and alternative text for every photograph.
- Component tests for the report loading, empty, and error states, and for the doctor list filter.
- Component tests for a doctor who belongs to two departments, showing both names on the profile and in both department lists.
- HttpClient tests for `ReportService`, including an empty report year and a missing `type`.

### ASP.NET Core

- Unit tests for report rules: unpublished is not returned, a non-current file is not returned, a non-PDF is rejected, another type and year can return several PDFs, and the storage key is absent from the DTO.
- API tests with `WebApplicationFactory` and a test database or SQLite stand-in only if SQL Server behaviour is not required. Prefer Testcontainers or a local SQL Server for the report queries that use the filtered unique index.
- Tests for the `type` validation and the `frame-ancestors` header on preview responses.
- File-store tests use a fake `IReportFileStore` in unit tests and Azurite in one integration test that streams a small PDF.

### End-to-end

Playwright against staging, a short suite:

1. Open Home and reach Departments and Contact. Contact shows Bari Brahmana, Jammu.
2. Open a doctor who is assigned to two departments and see both names.
3. Open Reports, choose ETP, switch year, and see title and description.
4. Preview a sample PDF (iframe request succeeds) and download it.

Patient flows are not tested because they do not exist. Excel is not tested in Phase 1.

---

## 21. Backup & Monitoring

### Backup

| Asset | Method | Notes |
|---|---|---|
| Report metadata | Azure SQL automated backup and point-in-time restore | 7 days on the free auto-pause offer. Increase retention on the paid configuration. |
| Report PDFs | Blob soft delete, 30 days, plus retained prior versions for 90 days | Test one restore before launch. |
| Static content and photographs | Git | Content is reviewed and versioned in pull requests. |
| Application | GitHub | Does not replace the database or the report files. |
| Configuration | Documented resource list and infrastructure settings | Secrets stay in Azure and GitHub, with owners known to more than one person. |

Recovery order: restore the database to a point when metadata matches the container, then confirm current storage keys, then redeploy the last good application build if needed.

### Logging and monitoring

- Report API: structured logs and Application Insights, with a daily ingestion cap.
- Alerts: report API availability, 5xx rate, and SQL pause or connection failures.
- Static site: host metrics for bandwidth so the 100 GB free quota is visible.
- A simple health endpoint, `GET /health`, checks process health and SQL connectivity. It does not require authentication and returns no personal data.

---

## 22. Risks & Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Free SQL allowance is consumed and the database pauses | Report list and downloads stop until next month. The static site stays up. | Accepted for this budget. Auto-pause is on. Tell the hospital when the allowance is close, and move to paid SQL only if they approve the cost. |
| App Service F1 stops after 60 CPU minutes | Report preview and download fail for the rest of the day. The static site stays up. | Accepted for this budget. Show a recoverable message on the reports page. |
| Hospital needs a developer to change doctors, leadership, departments, or phone numbers | Slower content updates | Accepted by ADR-8. Content is typed and reviewed in pull requests. Revisit with a content phase when self-service editing is needed. |
| An ETP or SMR PDF contains personal data | Public disclosure | The administrator reviews the PDF before `IsPublished`. The API cannot read the document and judge it. |
| The administrator publishes with hand-written SQL | Wrong file, type, or year | Follow the procedure in Section 12. Build the staff portal when uploads become frequent. |
| Patient data is added to Phase 1 tables or content | DPDP exposure before Phase 2 controls exist | Code review rule: no patient fields in `reports` or in static content, and no patient endpoints without the Phase 2 design. |
| Static content is out of date | Doctor or contact details are wrong on the live site | Content changes go through pull requests with a review step by the hospital. |
| The published contact email is a personal Gmail address | Ownership of the inbox is unclear, the address is exposed to spam, and staff turnover can lose access | Accepted for launch as supplied. Move to a hospital-domain mailbox when a domain is available. Update the content file and redeploy. |
| Repository lives under OneDrive | File locks and noisy Git changes | Keep the Git root stable, exclude build outputs, and prefer a local non-synced clone if locks appear. |
| Single region outage | Site or reports unavailable | Accepted for this budget. The region stays in India. |

---

## 23. Future Enhancements

In a sensible order after Phase 1 is live:

1. Staff portal so the administrator can upload, replace, publish, and unpublish PDF reports without editing SQL.
2. A content phase that moves informational content to SQL or a headless CMS, only if the hospital wants self-service editing.
3. Excel reports, only if the hospital asks for them later.
4. Full Angular SSR if report pages need to be fully rendered for search.
5. Enquiry form with spam protection.
6. Always-on API and SQL, and a custom domain, when a hosting budget is approved.
7. Phase 2 patient module under the DPDP Act: registration, profile, visits, appointments, search, consent, retention, and authentication.
8. CDN caching of published PDFs if download volume grows.
9. Additional languages.

---

## 24. Open Questions

Answered on 13 October 2026: hospital identity and Jammu address, India region, ETP (Effluent Treatment Plant) and SMR (Self-Monitoring Report) instead of one annual file, PDF only, administrator uploads, doctors in more than one department, a few photos, lowest hosting cost, no custom domain, and the DPDP Act for Phase 2.

Answered on 17 December 2026: maximum PDF size is 25 MB; Patient Information stays static in the Angular app; Vision, Mission, Leadership, and the other informational pages stay static, and only the yearly ETP and SMR reports are dynamic (ADR-8); contact details are phones +91 9906100631 and +91 9419198038, email palvijojra@gmail.com, and emergency number +91 9419198038; and the report administrator is Sumit, role Administrator.

No design questions remain open.

---

## 25. Implementation Readiness Checklist

Design review closed on 17 December 2026. No design questions remain open. The unchecked items below are setup tasks that do not change the design, and they can be completed in parallel with implementation.

- [x] Hospital name, Jammu address, India region, and DPDP classification recorded
- [x] Reports are ETP (Effluent Treatment Plant) and SMR (Self-Monitoring Report) PDFs, with several files per type and year
- [x] Excel removed from Phase 1
- [x] Doctors may belong to more than one department, modelled in static content
- [x] A few photographs, shipped with the site
- [x] Lowest-cost Azure free tiers, no custom domain
- [x] SMR public name confirmed as Self-Monitoring Report
- [x] 25 MB maximum PDF size confirmed
- [x] Patient Information confirmed as static content in the Angular app
- [x] Informational pages, including vision, mission, and leadership, confirmed as static content; only reports are dynamic (ADR-8)
- [x] Phone, email, and emergency number supplied (Section 7 A7, FR-9)
- [ ] Sample PDFs available for tests. A Self-Monitoring Report sample was identified outside the repository. An ETP sample is still needed. Report files stay out of Git.
- [x] Report administrator named: Sumit, role Administrator (A9, Section 12)
- [ ] Azure subscription in Central India available
- [ ] GitHub repository permissions and environment protection set
- [ ] This document’s out-of-scope list remains intact: no admin portal, no customer history, and no database-backed content in the first build

### Suggested build order

1. Solution skeleton: Angular shell with the static content structure, API health check, local SQL, CI build.
2. Static content files for Home, About, Vision, Mission and Leadership, Departments, Doctors (with department slugs), Services, Facilities, Patient Information, and Contact, with content tests.
3. A few hospital and doctor photographs as assets.
4. Reports schema, migration, and read API.
5. Reports page: type and year selection, PDF preview, and download.
6. Blob storage adapter and the administrator publish procedure.
7. Prerender, sitemap, accessibility pass, Playwright suite.
8. Staging deploy on the free tiers and a restore drill for one PDF and the database.
