import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FACILITIES } from '../../content/data/hospital-content';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-facilities-page',
  imports: [RouterLink],
  template: `
    <h1>Facilities</h1>
    <div class="card-grid">
      @for (facility of facilities; track facility.slug) {
        <article class="card">
          <p class="muted">{{ facility.category }}</p>
          <h2>
            <a [routerLink]="['/facilities', facility.slug]">{{ facility.name }}</a>
          </h2>
          <p>{{ facility.summary }}</p>
        </article>
      }
    </div>
  `,
})
export class FacilitiesPageComponent implements OnInit {
  private readonly seo = inject(SeoService);
  protected readonly facilities = [...FACILITIES].sort((a, b) => a.displayOrder - b.displayOrder);

  ngOnInit(): void {
    this.seo.update({
      title: 'Facilities',
      description: 'Diagnostic and inpatient facilities at New Life Hospital, Jammu.',
      path: '/facilities',
    });
  }
}
