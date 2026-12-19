import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DEPARTMENTS } from '../../content/data/hospital-content';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-departments-page',
  imports: [RouterLink],
  template: `
    <h1>Departments</h1>
    <div class="card-grid">
      @for (dept of departments; track dept.slug) {
        <article class="card">
          <h2>
            <a [routerLink]="['/departments', dept.slug]">{{ dept.name }}</a>
          </h2>
          <p>{{ dept.summary }}</p>
          @if (dept.locationInHospital) {
            <p class="muted">{{ dept.locationInHospital }}</p>
          }
        </article>
      }
    </div>
  `,
})
export class DepartmentsPageComponent implements OnInit {
  private readonly seo = inject(SeoService);
  protected readonly departments = [...DEPARTMENTS].sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );

  ngOnInit(): void {
    this.seo.update({
      title: 'Departments',
      description: 'Clinical departments at New Life Hospital, Bari Brahmana, Jammu.',
      path: '/departments',
    });
  }
}
