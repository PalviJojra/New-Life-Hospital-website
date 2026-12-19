import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DEPARTMENTS, HOSPITAL_SERVICES } from '../../content/data/hospital-content';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-service-detail-page',
  imports: [RouterLink],
  template: `
    @if (service(); as srv) {
      <p><a routerLink="/services">&larr; All Services</a></p>
      <article class="card prose">
        <h1>{{ srv.name }}</h1>
        <p>{{ srv.description }}</p>
        @if (department(); as dept) {
          <p>
            <strong>Department:</strong>
            <a [routerLink]="['/departments', dept.slug]">{{ dept.name }}</a>
          </p>
        }
      </article>
    } @else {
      <section class="card">
        <h1>Service Not Found</h1>
        <p>The requested service could not be found.</p>
        <a class="btn btn-primary" routerLink="/services">View All Services</a>
      </section>
    }
  `,
})
export class ServiceDetailPageComponent {
  private readonly seo = inject(SeoService);

  readonly slug = input<string>('');
  protected readonly service = computed(() =>
    HOSPITAL_SERVICES.find((s) => s.slug === this.slug()),
  );
  protected readonly department = computed(() => {
    const deptSlug = this.service()?.departmentSlug;
    return deptSlug ? DEPARTMENTS.find((d) => d.slug === deptSlug) : undefined;
  });

  constructor() {
    effect(() => {
      const srv = this.service();
      this.seo.update(
        srv
          ? { title: srv.name, description: srv.summary, path: `/services/${srv.slug}` }
          : { title: 'Service Not Found', description: 'The requested service could not be found.' },
      );
    });
  }
}
