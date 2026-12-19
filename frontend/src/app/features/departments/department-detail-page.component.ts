import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DEPARTMENTS, DOCTORS, HOSPITAL_SERVICES } from '../../content/data/hospital-content';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-department-detail-page',
  imports: [RouterLink],
  template: `
    @if (department(); as dept) {
      <p><a routerLink="/departments">&larr; All Departments</a></p>
      <article class="prose">
        <h1>{{ dept.name }}</h1>
        @if (dept.locationInHospital) {
          <p class="muted">{{ dept.locationInHospital }}</p>
        }
        <p>{{ dept.description }}</p>
      </article>

      @if (doctors().length > 0) {
        <section class="section">
          <h2>Doctors in {{ dept.name }}</h2>
          <div class="card-grid">
            @for (doctor of doctors(); track doctor.slug) {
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

      @if (services().length > 0) {
        <section class="section">
          <h2>Related Services</h2>
          <div class="card-grid">
            @for (service of services(); track service.slug) {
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
export class DepartmentDetailPageComponent {
  private readonly seo = inject(SeoService);

  readonly slug = input<string>('');
  protected readonly department = computed(() =>
    DEPARTMENTS.find((d) => d.slug === this.slug()),
  );
  protected readonly doctors = computed(() => {
    const dept = this.department();
    return dept ? DOCTORS.filter((doc) => doc.departmentSlugs.includes(dept.slug)) : [];
  });
  protected readonly services = computed(() => {
    const dept = this.department();
    return dept ? HOSPITAL_SERVICES.filter((srv) => srv.departmentSlug === dept.slug) : [];
  });

  constructor() {
    effect(() => {
      const dept = this.department();
      this.seo.update(
        dept
          ? { title: dept.name, description: dept.summary, path: `/departments/${dept.slug}` }
          : { title: 'Department Not Found', description: 'The requested department could not be found.' },
      );
    });
  }
}
