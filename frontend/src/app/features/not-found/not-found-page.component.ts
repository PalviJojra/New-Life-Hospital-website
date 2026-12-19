import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  template: `
    <section class="card">
      <h1>Page Not Found</h1>
      <p>The page you requested could not be found.</p>
      <a class="btn btn-primary" routerLink="/">Return to Home</a>
    </section>
  `,
})
export class NotFoundPageComponent implements OnInit {
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.update({
      title: 'Page Not Found',
      description: 'The requested page could not be found.',
    });
  }
}
