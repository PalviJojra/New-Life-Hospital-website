import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FACILITIES } from '../../content/data/hospital-content';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-facility-detail-page',
  imports: [RouterLink],
  template: `
    @if (facility(); as fac) {
      <p><a routerLink="/facilities">&larr; All Facilities</a></p>
      <article class="card prose">
        <p class="muted">{{ fac.category }}</p>
        <h1>{{ fac.name }}</h1>
        <p>{{ fac.description }}</p>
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
export class FacilityDetailPageComponent {
  private readonly seo = inject(SeoService);

  readonly slug = input<string>('');
  protected readonly facility = computed(() => FACILITIES.find((f) => f.slug === this.slug()));

  constructor() {
    effect(() => {
      const fac = this.facility();
      this.seo.update(
        fac
          ? { title: fac.name, description: fac.summary, path: `/facilities/${fac.slug}` }
          : { title: 'Facility Not Found', description: 'The requested facility could not be found.' },
      );
    });
  }
}
