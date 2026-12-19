import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HOSPITAL_SERVICES } from '../../content/data/hospital-content';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-services-page',
  imports: [RouterLink],
  template: `
    <h1>Services</h1>
    <div class="card-grid">
      @for (service of services; track service.slug) {
        <article class="card">
          <h2>
            <a [routerLink]="['/services', service.slug]">{{ service.name }}</a>
          </h2>
          <p>{{ service.summary }}</p>
        </article>
      }
    </div>
  `,
})
export class ServicesPageComponent implements OnInit {
  private readonly seo = inject(SeoService);
  protected readonly services = [...HOSPITAL_SERVICES].sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );

  ngOnInit(): void {
    this.seo.update({
      title: 'Services',
      description: 'Medical and emergency services offered at New Life Hospital.',
      path: '/services',
    });
  }
}
