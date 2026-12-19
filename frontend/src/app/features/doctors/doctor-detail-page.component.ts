import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DEPARTMENTS, DOCTORS } from '../../content/data/hospital-content';
import { Department, Doctor } from '../../content/models/content.models';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-doctor-detail-page',
  imports: [RouterLink],
  template: `
    @if (doctor) {
      <p><a routerLink="/doctors">&larr; All Doctors</a></p>
      <article class="card prose">
        <h1>{{ doctor.fullName }}</h1>
        <p class="muted">{{ doctor.designation }} &middot; {{ doctor.qualifications }}</p>
        <p><strong>Specialty:</strong> {{ doctor.specialty }}</p>
        <p>{{ doctor.bio }}</p>

        <h2>Departments</h2>
        <ul>
          @for (dept of departments; track dept.slug) {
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
export class DoctorDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);

  protected doctor?: Doctor;
  protected departments: Department[] = [];

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    this.doctor = DOCTORS.find((d) => d.slug === slug);

    if (this.doctor) {
      this.departments = DEPARTMENTS.filter((dept) =>
        this.doctor!.departmentSlugs.includes(dept.slug),
      );
      this.seo.update({
        title: this.doctor.fullName,
        description: `${this.doctor.fullName}, ${this.doctor.designation} at New Life Hospital.`,
        path: `/doctors/${this.doctor.slug}`,
      });
    } else {
      this.seo.update({
        title: 'Doctor Not Found',
        description: 'The requested doctor profile could not be found.',
      });
    }
  }
}
