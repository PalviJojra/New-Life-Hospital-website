import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FACILITIES } from '../../content/data/hospital-content';
import { Facility } from '../../content/models/content.models';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-facility-detail-page',
  imports: [RouterLink],
  template: `
    @if (facility) {
      <p><a routerLink="/facilities">&larr; All Facilities</a></p>
      <article class="card prose">
        <p class="muted">{{ facility.category }}</p>
        <h1>{{ facility.name }}</h1>
        <p>{{ facility.description }}</p>
      </article>
    } @else {
      <section class="card">
        <h1>Facility Not Found</h1>
        <p>The requested facility could not be found.</p>
        <a class="btn btn-primary" routerLink="/facilities">View All Facilities</a>
      </section>
    }
  `,
})
export class FacilityDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);

  protected facility?: Facility;

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    this.facility = FACILITIES.find((f) => f.slug === slug);

    if (this.facility) {
      this.seo.update({
        title: this.facility.name,
        description: this.facility.summary,
        path: `/facilities/${this.facility.slug}`,
      });
    } else {
      this.seo.update({
        title: 'Facility Not Found',
        description: 'The requested facility could not be found.',
      });
    }
  }
}
