import {
  ContactInfo,
  Department,
  Doctor,
  Facility,
  HospitalProfile,
  HospitalService,
  LeadershipMember,
  PatientInfoSection,
} from '../models/content.models';

export const HOSPITAL_PROFILE: HospitalProfile = {
  name: 'New Life Hospital',
  tagline: 'Compassionate, accessible healthcare for Bari Brahmana and Jammu.',
  aboutSummary:
    'New Life Hospital provides dependable multi-specialty medical care, emergency support, and transparent compliance reporting for patients and families in Bari Brahmana, Jammu.',
  aboutBody: [
    'Located on NH 44 at Anand Vihar, Bari Brahmana, New Life Hospital serves patients across Jammu and neighboring communities with outpatient, inpatient, diagnostic, and emergency care.',
    'Our clinical teams focus on clear communication, safe clinical protocols, and timely care for every patient who walks through our doors.',
  ],
  vision:
    'To be a trusted community hospital known for safe clinical outcomes, ethical practice, and respectful care.',
  mission:
    'To deliver timely, affordable, and patient-centered medical services while maintaining transparent environmental and operational compliance.',
  photos: [],
};

export const CONTACT_INFO: ContactInfo = {
  addressLines: ['NH 44, Anand Vihar, Bari Brahmana'],
  city: 'Jammu',
  state: 'Jammu and Kashmir',
  postalCode: '181133',
  country: 'India',
  phones: ['+91 9906100631', '+91 9419198038'],
  emergencyPhone: '+91 9419198038',
  email: 'palvijojra@gmail.com',
  mapUrl:
    'https://www.google.com/maps/search/?api=1&query=New+Life+Hospital+NH+44+Anand+Vihar+Bari+Brahmana+Jammu+181133',
};

export const LEADERSHIP_MEMBERS: LeadershipMember[] = [
  {
    id: 'medical-director',
    fullName: 'Hospital Leadership Team',
    role: 'Medical & Administrative Leadership',
    bio: 'Oversees clinical quality, patient safety, and regulatory compliance across all hospital departments.',
    displayOrder: 1,
  },
];

export const DEPARTMENTS: Department[] = [
  {
    slug: 'general-medicine',
    name: 'General Medicine',
    summary: 'Primary diagnosis, chronic disease management, and inpatient adult care.',
    description:
      'The General Medicine department manages acute illnesses, preventive health checks, diabetes, hypertension, and coordinated referrals to specialty care.',
    locationInHospital: 'Ground Floor, OPD Wing',
    displayOrder: 1,
  },
  {
    slug: 'emergency-and-trauma',
    name: 'Emergency & Trauma',
    summary: '24/7 stabilization, triage, and urgent medical response.',
    description:
      'Our Emergency & Trauma unit handles acute medical and surgical emergencies around the clock with rapid triage and ambulance coordination.',
    locationInHospital: 'Ground Floor, Main Entrance',
    displayOrder: 2,
  },
  {
    slug: 'obstetrics-and-gynecology',
    name: 'Obstetrics & Gynecology',
    summary: 'Maternal care, antenatal checkups, and women’s health services.',
    description:
      'Comprehensive care for women across all stages of life, including prenatal monitoring, safe delivery support, and gynecological consultations.',
    locationInHospital: 'First Floor, Maternity Wing',
    displayOrder: 3,
  },
];

export const DOCTORS: Doctor[] = [
  {
    slug: 'dr-rajesh-sharma',
    fullName: 'Dr. Rajesh Sharma',
    designation: 'Senior Consultant Physician',
    qualifications: 'MBBS, MD (General Medicine)',
    specialty: 'Internal Medicine & Acute Care',
    bio: 'Specializes in adult internal medicine, chronic disease management, and acute emergency stabilization.',
    departmentSlugs: ['general-medicine', 'emergency-and-trauma'],
    displayOrder: 1,
  },
  {
    slug: 'dr-anita-verma',
    fullName: 'Dr. Anita Verma',
    designation: 'Consultant Obstetrician & Gynecologist',
    qualifications: 'MBBS, MS (OBG)',
    specialty: 'Obstetrics & Gynecology',
    bio: 'Provides antenatal care, maternal wellness consultations, and women’s health guidance.',
    departmentSlugs: ['obstetrics-and-gynecology'],
    displayOrder: 2,
  },
];

export const HOSPITAL_SERVICES: HospitalService[] = [
  {
    slug: 'outpatient-consultations',
    name: 'Outpatient Consultations (OPD)',
    summary: 'Scheduled and walk-in consultations with hospital physicians.',
    description:
      'Daily outpatient consultations across General Medicine and specialty clinics with coordinated laboratory and pharmacy support.',
    departmentSlug: 'general-medicine',
    displayOrder: 1,
  },
  {
    slug: 'emergency-care',
    name: '24/7 Emergency Care',
    summary: 'Immediate triage and stabilization for urgent medical needs.',
    description:
      'Round-the-clock emergency response team reachable directly on +91 9419198038.',
    departmentSlug: 'emergency-and-trauma',
    displayOrder: 2,
  },
];

export const FACILITIES: Facility[] = [
  {
    slug: 'diagnostic-laboratory',
    name: 'Diagnostic Laboratory',
    category: 'Diagnostics',
    summary: 'Routine pathology and biochemistry testing for timely clinical decisions.',
    description:
      'In-house sample collection and routine diagnostic testing supporting both outpatient and inpatient care.',
    displayOrder: 1,
  },
  {
    slug: 'inpatient-wards',
    name: 'Inpatient Wards',
    category: 'Patient Care',
    summary: 'Clean, monitored recovery wards with nursing support.',
    description:
      'General and private rooms designed for comfortable recovery with continuous nursing supervision.',
    displayOrder: 2,
  },
];

export const PATIENT_INFO_SECTIONS: PatientInfoSection[] = [
  {
    id: 'visiting-hours',
    heading: 'Visiting Hours & Guidelines',
    body: [
      'Visitors are requested to follow ward visiting hours and maintain a quiet environment to support patient recovery.',
      'Please carry any previous prescriptions, discharge summaries, and diagnostic reports when visiting for a consultation.',
    ],
  },
  {
    id: 'emergency-guidance',
    heading: 'Emergency Assistance',
    body: [
      'For urgent medical assistance, call our emergency line at +91 9419198038 or proceed directly to the Emergency entrance on NH 44, Anand Vihar, Bari Brahmana.',
    ],
  },
];

export function sortByDisplayOrder<T extends { displayOrder: number }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => a.displayOrder - b.displayOrder);
}

export function toTelHref(phone: string): string {
  return `tel:${phone.replace(/\s+/g, '')}`;
}

