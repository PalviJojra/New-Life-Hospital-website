import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DEPARTMENTS, DOCTORS } from '../../content/data/hospital-content';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-doctor-detail-page',
  imports: [RouterLink],
  template: `
    @if (doctor(); as doc) {
      <p><a routerLink="/doctors">&larr; All Doctors</a></p>
      <article class="card prose">
        <h1>{{ doc.fullName }}</h1>
        <p class="muted">{{ doc.designation }} &middot; {{ doc.qualifications }}</p>
        <p><strong>Specialty:</strong> {{ doc.specialty }}</p>
        <p>{{ doc.bio }}</p>

        <h2>Departments</h2>
        <ul>
          @for (dept of departments(); track dept.slug) {
            <li>
              <a [routerLink]="['/departments', dept.slug]">{{ dept.name }}</a>
            </li>
          }
        </ul>
      </article>
    } @else {
      <section class="card">
        <h1>Doctor Not Found</h1>
        <p>The requested doctor profile could not be found.</p>
        <a class="btn btn-primary" routerLink="/doctors">View All Doctors</a>
      </section>
    }
  `,
})
export class DoctorDetailPageComponent {
  private readonly seo = inject(SeoService);

  readonly slug = input<string>('');
  protected readonly doctor = computed(() => DOCTORS.find((d) => d.slug === this.slug()));
  protected readonly departments = computed(() => {
    const doc = this.doctor();
    return doc ? DEPARTMENTS.filter((dept) => doc.departmentSlugs.includes(dept.slug)) : [];
  });

  constructor() {
    effect(() => {
      const doc = this.doctor();
      this.seo.update(
        doc
          ? {
              title: doc.fullName,
              description: `${doc.fullName}, ${doc.designation} at New Life Hospital.`,
              path: `/doctors/${doc.slug}`,
            }
          : { title: 'Doctor Not Found', description: 'The requested doctor profile could not be found.' },
      );
    });
  }
}
