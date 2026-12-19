import { Component, OnInit, inject } from '@angular/core';
import { HOSPITAL_PROFILE } from '../../content/data/hospital-content';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-about-page',
  template: `
    <article class="prose">
      <h1>About {{ hospital.name }}</h1>
      <p class="lead">{{ hospital.aboutSummary }}</p>
      @for (paragraph of hospital.aboutBody; track paragraph) {
        <p>{{ paragraph }}</p>
      }
    </article>
  `,
})
export class AboutPageComponent implements OnInit {
  private readonly seo = inject(SeoService);
  protected readonly hospital = HOSPITAL_PROFILE;

  ngOnInit(): void {
    this.seo.update({
      title: 'About',
      description: this.hospital.aboutSummary,
      path: '/about',
    });
  }
}
