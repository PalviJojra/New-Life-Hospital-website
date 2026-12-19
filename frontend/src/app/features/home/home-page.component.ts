import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  CONTACT_INFO,
  DEPARTMENTS,
  DOCTORS,
  FACILITIES,
  HOSPITAL_PROFILE,
  HOSPITAL_SERVICES,
  sortByDisplayOrder,
  toTelHref,
} from '../../content/data/hospital-content';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink],
  template: `
    <section class="hero">
      <p class="eyebrow">Bari Brahmana, Jammu &middot; NH 44, Anand Vihar</p>
      <h1>{{ hospital.name }}</h1>
      <p class="lead">{{ hospital.tagline }}</p>
      <p class="prose">{{ hospital.aboutSummary }}</p>
      <div class="actions">
        <a class="btn btn-primary" routerLink="/departments">Explore Departments</a>
        <a class="btn btn-secondary" routerLink="/doctors">Meet Our Doctors</a>
        <a class="btn btn-secondary" routerLink="/reports">ETP &amp; SMR Reports</a>
        <a class="btn btn-emergency" [href]="toTelHref(contact.emergencyPhone)">
          Emergency: {{ contact.emergencyPhone }}
        </a>
      </div>
    </section>

    <section class="info-strip" aria-label="Quick hospital information">
      <div class="info-strip__item">
        <span class="info-strip__label">24/7 Emergency</span>
        <a [href]="toTelHref(contact.emergencyPhone)">{{ contact.emergencyPhone }}</a>
      </div>
      <div class="info-strip__item">
        <span class="info-strip__label">General Enquiries</span>
        <a [href]="toTelHref(contact.phones[0])">{{ contact.phones[0] }}</a>
      </div>
      <div class="info-strip__item">
        <span class="info-strip__label">Email</span>
        <a [href]="'mailto:' + contact.email">{{ contact.email }}</a>
      </div>
      <div class="info-strip__item">
        <span class="info-strip__label">Location</span>
        <a [href]="contact.mapUrl" target="_blank" rel="noopener">NH 44, Bari Brahmana, Jammu</a>
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <h2>Clinical Departments</h2>
        <a routerLink="/departments">View all &rarr;</a>
      </div>
      <div class="card-grid">
        @for (dept of departments; track dept.slug) {
          <article class="card">
            <h3>
              <a [routerLink]="['/departments', dept.slug]">{{ dept.name }}</a>
            </h3>
            <p>{{ dept.summary }}</p>
            @if (dept.locationInHospital) {
              <p class="muted">{{ dept.locationInHospital }}</p>
            }
          </article>
        }
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <h2>Our Doctors</h2>
        <a routerLink="/doctors">View all &rarr;</a>
      </div>
      <div class="card-grid">
        @for (doctor of doctors; track doctor.slug) {
          <article class="card">
            <h3>
              <a [routerLink]="['/doctors', doctor.slug]">{{ doctor.fullName }}</a>
            </h3>
            <p class="muted">{{ doctor.designation }}</p>
            <p>{{ doctor.qualifications }}</p>
          </article>
        }
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <h2>Services &amp; Facilities</h2>
        <a routerLink="/services">View services &rarr;</a>
      </div>
      <div class="card-grid">
        @for (service of services; track service.slug) {
          <article class="card">
            <span class="badge">Service</span>
            <h3>
              <a [routerLink]="['/services', service.slug]">{{ service.name }}</a>
            </h3>
            <p>{{ service.summary }}</p>
          </article>
        }
        @for (facility of facilities; track facility.slug) {
          <article class="card">
            <span class="badge">{{ facility.category }}</span>
            <h3>
              <a [routerLink]="['/facilities', facility.slug]">{{ facility.name }}</a>
            </h3>
            <p>{{ facility.summary }}</p>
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
  protected readonly toTelHref = toTelHref;
  protected readonly departments = sortByDisplayOrder(DEPARTMENTS);
  protected readonly doctors = sortByDisplayOrder(DOCTORS);
  protected readonly services = sortByDisplayOrder(HOSPITAL_SERVICES);
  protected readonly facilities = sortByDisplayOrder(FACILITIES);

  ngOnInit(): void {
    this.seo.update({
      title: 'Home',
      description: this.hospital.aboutSummary,
      path: '/',
    });
  }
}
