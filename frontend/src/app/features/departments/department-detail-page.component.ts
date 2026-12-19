import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DEPARTMENTS, DOCTORS, HOSPITAL_SERVICES } from '../../content/data/hospital-content';
import { Department, Doctor, HospitalService } from '../../content/models/content.models';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-department-detail-page',
  imports: [RouterLink],
  template: `
    @if (department) {
      <p><a routerLink="/departments">&larr; All Departments</a></p>
      <article class="prose">
        <h1>{{ department.name }}</h1>
        @if (department.locationInHospital) {
          <p class="muted">{{ department.locationInHospital }}</p>
        }
        <p>{{ department.description }}</p>
      </article>

      @if (doctors.length > 0) {
        <section class="section">
          <h2>Doctors in {{ department.name }}</h2>
          <div class="card-grid">
            @for (doctor of doctors; track doctor.slug) {
              <article class="card">
                <h3>
                  <a [routerLink]="['/doctors', doctor.slug]">{{ doctor.fullName }}</a>
                </h3>
                <p class="muted">{{ doctor.designation }}</p>
                <p>{{ doctor.qualifications }}</p>
              </article>
            }
          </div>
        </section>
      }

      @if (services.length > 0) {
        <section class="section">
          <h2>Related Services</h2>
          <div class="card-grid">
            @for (service of services; track service.slug) {
              <article class="card">
                <h3>
                  <a [routerLink]="['/services', service.slug]">{{ service.name }}</a>
                </h3>
                <p>{{ service.summary }}</p>
              </article>
            }
          </div>
        </section>
      }
    } @else {
      <section class="card">
        <h1>Department Not Found</h1>
        <p>The requested department could not be found.</p>
        <a class="btn btn-primary" routerLink="/departments">View All Departments</a>
      </section>
    }
  `,
})
export class DepartmentDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);

  protected department?: Department;
  protected doctors: Doctor[] = [];
  protected services: HospitalService[] = [];

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    this.department = DEPARTMENTS.find((d) => d.slug === slug);

    if (this.department) {
      this.doctors = DOCTORS.filter((doc) => doc.departmentSlugs.includes(this.department!.slug));
      this.services = HOSPITAL_SERVICES.filter(
        (srv) => srv.departmentSlug === this.department!.slug,
      );
      this.seo.update({
        title: this.department.name,
        description: this.department.summary,
        path: `/departments/${this.department.slug}`,
      });
    } else {
      this.seo.update({
        title: 'Department Not Found',
        description: 'The requested department could not be found.',
      });
    }
  }
}
