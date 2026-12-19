import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DEPARTMENTS, DOCTORS } from '../../content/data/hospital-content';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-doctors-page',
  imports: [RouterLink],
  template: `
    <h1>Doctors</h1>

    <div class="filter-bar" role="group" aria-label="Filter doctors by department">
      <button
        type="button"
        class="filter-btn"
        [class.is-active]="selectedDepartment() === 'all'"
        (click)="selectedDepartment.set('all')"
      >
        All Departments
      </button>
      @for (dept of departments; track dept.slug) {
        <button
          type="button"
          class="filter-btn"
          [class.is-active]="selectedDepartment() === dept.slug"
          (click)="selectedDepartment.set(dept.slug)"
        >
          {{ dept.name }}
        </button>
      }
    </div>

    <div class="card-grid">
      @for (doctor of filteredDoctors(); track doctor.slug) {
        <article class="card">
          <h2>
            <a [routerLink]="['/doctors', doctor.slug]">{{ doctor.fullName }}</a>
          </h2>
          <p class="muted">{{ doctor.designation }} &middot; {{ doctor.qualifications }}</p>
          <p>{{ doctor.specialty }}</p>
          <p class="muted">
            Departments:
            @for (deptName of getDepartmentNames(doctor.departmentSlugs); track deptName; let last = $last) {
              {{ deptName }}@if (!last) {, }
            }
          </p>
        </article>
      } @empty {
        <p class="card">No doctors are listed for this department yet.</p>
      }
    </div>
  `,
})
export class DoctorsPageComponent implements OnInit {
  private readonly seo = inject(SeoService);

  protected readonly departments = [...DEPARTMENTS].sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );
  protected readonly selectedDepartment = signal<string>('all');

  protected readonly filteredDoctors = computed(() => {
    const slug = this.selectedDepartment();
    const sorted = [...DOCTORS].sort((a, b) => a.displayOrder - b.displayOrder);
    return slug === 'all' ? sorted : sorted.filter((d) => d.departmentSlugs.includes(slug));
  });

  ngOnInit(): void {
    this.seo.update({
      title: 'Doctors',
      description: 'Meet the physicians and specialists at New Life Hospital, Jammu.',
      path: '/doctors',
    });
  }

  protected getDepartmentNames(slugs: string[]): string[] {
    return slugs
      .map((slug) => DEPARTMENTS.find((d) => d.slug === slug)?.name)
      .filter((name): name is string => Boolean(name));
  }
}
