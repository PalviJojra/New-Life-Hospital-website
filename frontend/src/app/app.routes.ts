import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/home/home-page.component').then((m) => m.HomePageComponent),
  },
  {
    path: 'about',
    loadComponent: () =>
      import('./features/about/about-page.component').then((m) => m.AboutPageComponent),
  },
  {
    path: 'leadership',
    loadComponent: () =>
      import('./features/leadership/leadership-page.component').then(
        (m) => m.LeadershipPageComponent,
      ),
  },
  {
    path: 'departments',
    loadComponent: () =>
      import('./features/departments/departments-page.component').then(
        (m) => m.DepartmentsPageComponent,
      ),
  },
  {
    path: 'departments/:slug',
    loadComponent: () =>
      import('./features/departments/department-detail-page.component').then(
        (m) => m.DepartmentDetailPageComponent,
      ),
  },
  {
    path: 'doctors',
    loadComponent: () =>
      import('./features/doctors/doctors-page.component').then((m) => m.DoctorsPageComponent),
  },
  {
    path: 'doctors/:slug',
    loadComponent: () =>
      import('./features/doctors/doctor-detail-page.component').then(
        (m) => m.DoctorDetailPageComponent,
      ),
  },
  {
    path: 'services',
    loadComponent: () =>
      import('./features/services/services-page.component').then((m) => m.ServicesPageComponent),
  },
  {
    path: 'services/:slug',
    loadComponent: () =>
      import('./features/services/service-detail-page.component').then(
        (m) => m.ServiceDetailPageComponent,
      ),
  },
  {
    path: 'facilities',
    loadComponent: () =>
      import('./features/facilities/facilities-page.component').then(
        (m) => m.FacilitiesPageComponent,
      ),
  },
  {
    path: 'facilities/:slug',
    loadComponent: () =>
      import('./features/facilities/facility-detail-page.component').then(
        (m) => m.FacilityDetailPageComponent,
      ),
  },
  {
    path: 'patient-information',
    loadComponent: () =>
      import('./features/patient-information/patient-info-page.component').then(
        (m) => m.PatientInfoPageComponent,
      ),
  },
  {
    path: 'contact',
    loadComponent: () =>
      import('./features/contact/contact-page.component').then((m) => m.ContactPageComponent),
  },
  {
    path: 'reports',
    loadComponent: () =>
      import('./features/reports/reports-page.component').then((m) => m.ReportsPageComponent),
  },
  {
    path: 'reports/:slug',
    loadComponent: () =>
      import('./features/reports/report-detail-page.component').then(
        (m) => m.ReportDetailPageComponent,
      ),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./features/not-found/not-found-page.component').then((m) => m.NotFoundPageComponent),
  },
];
