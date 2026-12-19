import { Component, OnInit, inject } from '@angular/core';
import { PATIENT_INFO_SECTIONS } from '../../content/data/hospital-content';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-patient-info-page',
  template: `
    <h1>Patient Information</h1>
    <div class="stack">
      @for (section of sections; track section.id) {
        <section class="card">
          <h2>{{ section.heading }}</h2>
          @for (paragraph of section.body; track paragraph) {
            <p>{{ paragraph }}</p>
          }
        </section>
      }
    </div>
  `,
})
export class PatientInfoPageComponent implements OnInit {
  private readonly seo = inject(SeoService);
  protected readonly sections = PATIENT_INFO_SECTIONS;

  ngOnInit(): void {
    this.seo.update({
      title: 'Patient Information',
      description: 'Visiting hours, consultation preparation, and emergency guidance for patients.',
      path: '/patient-information',
    });
  }
}
