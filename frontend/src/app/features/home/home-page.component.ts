import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  CONTACT_INFO,
  DEPARTMENTS,
  HOSPITAL_PROFILE,
  HOSPITAL_SERVICES,
} from '../../content/data/hospital-content';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink],
  template: `
    <section class="hero">
      <h1>{{ hospital.name }}</h1>
      <p class="lead">{{ hospital.tagline }}</p>
      <p>{{ hospital.aboutSummary }}</p>
      <div class="actions">
        <a class="btn btn-primary" routerLink="/departments">Explore Departments</a>
        <a class="btn btn-secondary" routerLink="/reports">View ETP &amp; SMR Reports</a>
        <a class="btn btn-emergency" [href]="'tel:' + contact.emergencyPhone">
          Emergency: {{ contact.emergencyPhone }}
        </a>
      </div>
    </section>

    <section class="section">
      <h2>Key Departments</h2>
      <div class="card-grid">
        @for (dept of departments; track dept.slug) {
          <article class="card">
            <h3>
              <a [routerLink]="['/departments', dept.slug]">{{ dept.name }}</a>
            </h3>
            <p>{{ dept.summary }}</p>
          </article>
        }
      </div>
    </section>

    <section class="section">
      <h2>Core Services</h2>
      <div class="card-grid">
        @for (service of services; track service.slug) {
          <article class="card">
            <h3>
              <a [routerLink]="['/services', service.slug]">{{ service.name }}</a>
            </h3>
            <p>{{ service.summary }}</p>
          </article>
        }
      </div>
    </section>
  `,
})
export class HomePageComponent implements OnInit {
  private readonly seo = inject(SeoService);

  protected readonly hospital = HOSPITAL_PROFILE;
  protected readonly contact = CONTACT_INFO;
  protected readonly departments = DEPARTMENTS;
  protected readonly services = HOSPITAL_SERVICES;

  ngOnInit(): void {
    this.seo.update({
      title: 'Home',
      description: this.hospital.aboutSummary,
      path: '/',
    });
  }
}
