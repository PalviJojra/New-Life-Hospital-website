import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CONTACT_INFO, HOSPITAL_PROFILE, toTelHref } from '../../content/data/hospital-content';

@Component({
  selector: 'app-site-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './site-layout.component.html',
  styleUrl: './site-layout.component.scss',
})
export class SiteLayoutComponent {
  protected readonly hospital = HOSPITAL_PROFILE;
  protected readonly contact = CONTACT_INFO;
  protected readonly toTelHref = toTelHref;

  protected readonly navItems = [
    { label: 'Home', path: '/', exact: true },
    { label: 'About', path: '/about', exact: false },
    { label: 'Leadership', path: '/leadership', exact: false },
    { label: 'Departments', path: '/departments', exact: false },
    { label: 'Doctors', path: '/doctors', exact: false },
    { label: 'Services', path: '/services', exact: false },
    { label: 'Facilities', path: '/facilities', exact: false },
    { label: 'Patient Info', path: '/patient-information', exact: false },
    { label: 'Reports', path: '/reports', exact: false },
    { label: 'Contact', path: '/contact', exact: false },
  ];
}
