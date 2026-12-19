import { describe, expect, it } from 'vitest';
import {
  CONTACT_INFO,
  DEPARTMENTS,
  DOCTORS,
  FACILITIES,
  HOSPITAL_PROFILE,
  HOSPITAL_SERVICES,
  LEADERSHIP_MEMBERS,
} from './hospital-content';
import { PhotoAsset } from '../models/content.models';

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

describe('Static hospital content integrity (Spec 03)', () => {
  it('uses unique, valid slugs across departments, doctors, services, and facilities', () => {
    const groups = [DEPARTMENTS, DOCTORS, HOSPITAL_SERVICES, FACILITIES];
    for (const group of groups) {
      const slugs = group.map((item) => item.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
      for (const slug of slugs) {
        expect(slug).toMatch(SLUG_REGEX);
      }
    }
  });

  it('resolves every doctor departmentSlugs and service departmentSlug to an existing department', () => {
    const departmentSlugs = new Set(DEPARTMENTS.map((d) => d.slug));

    for (const doctor of DOCTORS) {
      expect(doctor.departmentSlugs.length).toBeGreaterThan(0);
      for (const slug of doctor.departmentSlugs) {
        expect(departmentSlugs.has(slug)).toBe(true);
      }
    }

    for (const service of HOSPITAL_SERVICES) {
      if (service.departmentSlug) {
        expect(departmentSlugs.has(service.departmentSlug)).toBe(true);
      }
    }
  });

  it('validates every PhotoAsset has non-empty alt and positive dimensions', () => {
    const photos: PhotoAsset[] = [
      ...HOSPITAL_PROFILE.photos,
      ...LEADERSHIP_MEMBERS.flatMap((m) => (m.photo ? [m.photo] : [])),
      ...DOCTORS.flatMap((d) => (d.photo ? [d.photo] : [])),
    ];

    for (const photo of photos) {
      expect(photo.alt.trim().length).toBeGreaterThan(0);
      expect(photo.width).toBeGreaterThan(0);
      expect(photo.height).toBeGreaterThan(0);
    }
  });

  it('contains confirmed New Life Hospital contact details', () => {
    expect(CONTACT_INFO.addressLines.join(' ')).toContain('Bari Brahmana');
    expect(CONTACT_INFO.city).toBe('Jammu');
    expect(CONTACT_INFO.phones).toContain('+91 9906100631');
    expect(CONTACT_INFO.phones).toContain('+91 9419198038');
    expect(CONTACT_INFO.emergencyPhone).toBe('+91 9419198038');
    expect(CONTACT_INFO.email).toBe('palvijojra@gmail.com');
  });
});
