import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DEPARTMENTS, HOSPITAL_SERVICES } from '../../content/data/hospital-content';
import { Department, HospitalService } from '../../content/models/content.models';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-service-detail-page',
  imports: [RouterLink],
  template: `
    @if (service) {
      <p><a routerLink="/services">&larr; All Services</a></p>
      <article class="card prose">
        <h1>{{ service.name }}</h1>
        <p>{{ service.description }}</p>
        @if (department) {
          <p>
            <strong>Department:</strong>
            <a [routerLink]="['/departments', department.slug]">{{ department.name }}</a>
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
export class ServiceDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);

  protected service?: HospitalService;
  protected department?: Department;

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    this.service = HOSPITAL_SERVICES.find((s) => s.slug === slug);

    if (this.service) {
      this.department = DEPARTMENTS.find((d) => d.slug === this.service?.departmentSlug);
      this.seo.update({
        title: this.service.name,
        description: this.service.summary,
        path: `/services/${this.service.slug}`,
      });
    } else {
      this.seo.update({
        title: 'Service Not Found',
        description: 'The requested service could not be found.',
      });
    }
  }
}
