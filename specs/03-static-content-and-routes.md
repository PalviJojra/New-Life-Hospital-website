# Spec 03 — Static Content & Routes

**Source:** `HOSPITAL_WEBSITE_SOFTWARE_DESIGN.md` (Sections 2, 4, 8 ADR-8, 9, 14, 16, 20)

## 1. Confirmed Hospital Data (Phase 1 Baseline)

All informational pages are static TypeScript content in `src/app/content/` (ADR-8). No API calls are made by informational pages.

- **Name:** New Life Hospital
- **Address:** NH 44, Anand Vihar, Bari Brahmana, Jammu, Jammu and Kashmir 181133, India
- **Phones:** `+91 9906100631`, `+91 9419198038`
- **Emergency Phone:** `+91 9419198038` (displayed persistently in header and footer as text, not color alone)
- **Email:** `palvijojra@gmail.com`

## 2. TypeScript Content Models (`src/app/content/models/`)

```ts
export interface PhotoAsset {
  src: string;   // e.g. 'assets/hospital/exterior.webp'
  alt: string;   // required non-empty description
  width: number;
  height: number;
}

export interface HospitalProfile {
  name: string;
  tagline: string;
  aboutSummary: string;
  aboutBody: string[];
  vision: string;
  mission: string;
  photos: PhotoAsset[];
}

export interface ContactInfo {
  addressLines: string[];
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phones: string[];
  emergencyPhone: string;
  email: string;
  mapUrl: string;
}

export interface LeadershipMember {
  id: string;
  fullName: string;
  role: string;
  bio: string;
  displayOrder: number;
  photo?: PhotoAsset;
}

export interface Department {
  slug: string;
  name: string;
  summary: string;
  description: string;
  locationInHospital?: string;
  displayOrder: number;
}

export interface Doctor {
  slug: string;
  fullName: string;
  designation: string;
  qualifications: string;
  specialty: string;
  bio: string;
  departmentSlugs: string[]; // supports doctors in multiple departments
  displayOrder: number;
  photo?: PhotoAsset;
}

export interface HospitalService {
  slug: string;
  name: string;
  summary: string;
  description: string;
  departmentSlug?: string;
  displayOrder: number;
}

export interface Facility {
  slug: string;
  name: string;
  category: string;
  summary: string;
  description: string;
  displayOrder: number;
}

export interface PatientInfoSection {
  id: string;
  heading: string;
  body: string[];
}
```

## 3. Angular Routes (Lazy Loaded)

| Route | Feature | Page Title |
|---|---|---|
| `/` | `home` | `New Life Hospital \| Home` |
| `/about` | `about` | `New Life Hospital \| About` |
| `/leadership` | `leadership` | `New Life Hospital \| Vision, Mission & Leadership` |
| `/departments` | `departments` | `New Life Hospital \| Departments` |
| `/departments/:slug` | `departments` | `New Life Hospital \| {Department}` |
| `/doctors` | `doctors` | `New Life Hospital \| Doctors` |
| `/doctors/:slug` | `doctors` | `New Life Hospital \| {Doctor}` |
| `/services` | `services` | `New Life Hospital \| Services` |
| `/services/:slug` | `services` | `New Life Hospital \| {Service}` |
| `/facilities` | `facilities` | `New Life Hospital \| Facilities` |
| `/facilities/:slug` | `facilities` | `New Life Hospital \| {Facility}` |
| `/patient-information` | `patient-information` | `New Life Hospital \| Patient Information` |
| `/contact` | `contact` | `New Life Hospital \| Contact & Emergency` |
| `/reports` | `reports` | `New Life Hospital \| Reports` |
| `/reports/:slug` | `reports` | `New Life Hospital \| {Report Title}` |
| `**` | `not-found` | `New Life Hospital \| Page Not Found` |

## 4. Layout, Photos & SEO Rules

- **Landmarks:** Skip link -> `<header>` -> `<main>` -> `<footer>`. One `<h1>` per page.
- **Photos:** Stored in `src/assets/hospital/` and `src/assets/doctors/`. Compressed WebP/JPEG with explicit `width`, `height`, and `loading="lazy"` below the fold. No photo gallery or lightbox.
- **SEO:** One `SeoService` sets `<title>`, `<meta name="description">`, Open Graph tags, and `<link rel="canonical">`.
- **Prerendering:** All static routes and slug routes from `src/app/content/` are prerendered at `ng build` time.

## 5. Acceptance Test Cases (Angular Unit & Component Tests)

1. All `slug` values across `departments`, `doctors`, `services`, and `facilities` are unique and match `^[a-z0-9]+(?:-[a-z0-9]+)*$`.
2. Every `departmentSlugs` entry on a `Doctor` and every `departmentSlug` on a `HospitalService` resolves to an existing `Department.slug`.
3. Every `PhotoAsset` has non-empty `alt`, `width > 0`, and `height > 0`.
4. `ContactInfo` contains Bari Brahmana, Jammu, `+91 9906100631`, `+91 9419198038`, and `palvijojra@gmail.com`.
5. A doctor assigned to two departments appears on both department detail pages and shows both department names on their profile page.
6. Doctors list filters correctly by department slug.
