import { Component, OnInit, inject } from '@angular/core';
import { CONTACT_INFO, HOSPITAL_PROFILE, toTelHref } from '../../content/data/hospital-content';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-contact-page',
  template: `
    <h1>Contact &amp; Emergency</h1>

    <div class="card-grid">
      <section class="card">
        <h2>Address</h2>
        <p>{{ hospital.name }}</p>
        @for (line of contact.addressLines; track line) {
          <p>{{ line }}</p>
        }
        <p>
          {{ contact.city }}, {{ contact.state }} {{ contact.postalCode }}, {{ contact.country }}
        </p>
        <p>
          <a class="btn btn-secondary" [href]="contact.mapUrl" target="_blank" rel="noopener">
            Open in Google Maps
          </a>
        </p>
      </section>

      <section class="card">
        <h2>Phone &amp; Email</h2>
        <p>
          <strong>Emergency Helpline:</strong>
          <a [href]="toTelHref(contact.emergencyPhone)">{{ contact.emergencyPhone }}</a>
        </p>
        <p>
          <strong>General Phones:</strong>
          @for (phone of contact.phones; track phone; let last = $last) {
            <a [href]="toTelHref(phone)">{{ phone }}</a>@if (!last) {, }
          }
        </p>
        <p>
          <strong>Email:</strong>
          <a [href]="'mailto:' + contact.email">{{ contact.email }}</a>
        </p>
      </section>
    </div>
  `,
})
export class ContactPageComponent implements OnInit {
  private readonly seo = inject(SeoService);
  protected readonly hospital = HOSPITAL_PROFILE;
  protected readonly contact = CONTACT_INFO;
  protected readonly toTelHref = toTelHref;

  ngOnInit(): void {
    this.seo.update({
      title: 'Contact & Emergency',
      description: `Contact ${this.hospital.name} in Bari Brahmana, Jammu. Emergency: ${this.contact.emergencyPhone}.`,
      path: '/contact',
    });
  }
}
