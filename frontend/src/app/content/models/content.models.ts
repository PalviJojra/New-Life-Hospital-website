export interface PhotoAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface HospitalProfile {
  name: string;
  tagline: string;
  aboutSummary: string;
  aboutBody: string[];
  vision: string;
  mission: string;
  photos: PhotoAsset[];
}

export interface ContactInfo {
  addressLines: string[];
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phones: string[];
  emergencyPhone: string;
  email: string;
  mapUrl: string;
}

export interface LeadershipMember {
  id: string;
  fullName: string;
  role: string;
  bio: string;
  displayOrder: number;
  photo?: PhotoAsset;
}

export interface Department {
  slug: string;
  name: string;
  summary: string;
  description: string;
  locationInHospital?: string;
  displayOrder: number;
}

export interface Doctor {
  slug: string;
  fullName: string;
  designation: string;
  qualifications: string;
  specialty: string;
  bio: string;
  departmentSlugs: string[];
  displayOrder: number;
  photo?: PhotoAsset;
}

export interface HospitalService {
  slug: string;
  name: string;
  summary: string;
  description: string;
  departmentSlug?: string;
  displayOrder: number;
}

export interface Facility {
  slug: string;
  name: string;
  category: string;
  summary: string;
  description: string;
  displayOrder: number;
}

export interface PatientInfoSection {
  id: string;
  heading: string;
  body: string[];
}
