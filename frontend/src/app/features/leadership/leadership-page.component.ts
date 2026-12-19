import { Component, OnInit, inject } from '@angular/core';
import { HOSPITAL_PROFILE, LEADERSHIP_MEMBERS } from '../../content/data/hospital-content';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-leadership-page',
  template: `
    <h1>Vision, Mission &amp; Leadership</h1>

    <section class="card-grid section">
      <article class="card">
        <h2>Our Vision</h2>
        <p>{{ hospital.vision }}</p>
      </article>
      <article class="card">
        <h2>Our Mission</h2>
        <p>{{ hospital.mission }}</p>
      </article>
    </section>

    <section class="section">
      <h2>Leadership</h2>
      <div class="card-grid">
        @for (member of leaders; track member.id) {
          <article class="card">
            <h3>{{ member.fullName }}</h3>
            <p class="muted">{{ member.role }}</p>
            <p>{{ member.bio }}</p>
          </article>
        }
      </div>
    </section>
  `,
})
export class LeadershipPageComponent implements OnInit {
  private readonly seo = inject(SeoService);
  protected readonly hospital = HOSPITAL_PROFILE;
  protected readonly leaders = [...LEADERSHIP_MEMBERS].sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );

  ngOnInit(): void {
    this.seo.update({
      title: 'Vision, Mission & Leadership',
      description: `Vision, mission, and leadership of ${this.hospital.name}.`,
      path: '/leadership',
    });
  }
}
