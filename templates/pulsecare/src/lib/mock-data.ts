/* DEMO_CONTENT
 * Mock patient / provider records, lab results, and clinical timeline
 * fixtures used to populate dashboard widgets and the patient portal.
 * All names, MRNs, addresses, emails, and clinical details are
 * fictional. Replace before production use — developers wiring real PHI
 * MUST swap this file for a server-fetched data source under HIPAA-
 * appropriate access controls.
 */
import { SITE_CONFIG } from "@/config/site";

// ─── Patient Records ──────────────────────────────────────────────

export type PatientStatus = "active" | "inactive" | "critical";

export interface Patient {
  id: string;
  name: string;
  age: number;
  dob: string;
  condition: string;
  provider: string;
  lastVisit: string;
  status: PatientStatus;
}

export { MOCK_PATIENTS } from "./mock-data-patients";

// ─── Vitals History (12-month longitudinal for P-001) ─────────────

export interface VitalsEntry {
  date: string;
  heartRate: number;
  systolic: number;
  diastolic: number;
  spo2: number;
  weight: number;
  temp: number;
}

export const MOCK_VITALS: VitalsEntry[] = [
  { date: "2024-01-10", heartRate: 74, systolic: 138, diastolic: 88, spo2: 98, weight: 74.2, temp: 36.7 },
  { date: "2024-02-08", heartRate: 72, systolic: 142, diastolic: 91, spo2: 97, weight: 74.8, temp: 36.9 },
  { date: "2024-03-14", heartRate: 76, systolic: 145, diastolic: 93, spo2: 97, weight: 75.1, temp: 37.0 },
  { date: "2024-04-11", heartRate: 71, systolic: 136, diastolic: 87, spo2: 98, weight: 74.5, temp: 36.6 },
  { date: "2024-05-09", heartRate: 68, systolic: 130, diastolic: 84, spo2: 99, weight: 73.9, temp: 36.5 },
  { date: "2024-06-13", heartRate: 75, systolic: 128, diastolic: 82, spo2: 99, weight: 73.4, temp: 36.8 },
  { date: "2024-07-11", heartRate: 80, systolic: 132, diastolic: 85, spo2: 98, weight: 73.7, temp: 37.1 },
  { date: "2024-08-08", heartRate: 82, systolic: 135, diastolic: 86, spo2: 98, weight: 74.0, temp: 37.2 },
  { date: "2024-09-12", heartRate: 78, systolic: 129, diastolic: 83, spo2: 99, weight: 73.2, temp: 36.6 },
  { date: "2024-10-10", heartRate: 73, systolic: 124, diastolic: 79, spo2: 99, weight: 72.8, temp: 36.5 },
  { date: "2024-11-07", heartRate: 70, systolic: 118, diastolic: 76, spo2: 99, weight: 72.4, temp: 36.4 },
  { date: "2024-11-28", heartRate: 69, systolic: 116, diastolic: 74, spo2: 99, weight: 72.1, temp: 36.6 },
];

// ─── Patient Timeline ─────────────────────────────────────────────

export type TimelineEventType = "visit" | "lab" | "medication" | "note" | "vital";

export interface TimelineEvent {
  id: string;
  date: string;
  type: TimelineEventType;
  title: string;
  description: string;
  provider: string;
  status: string;
}

export { MOCK_TIMELINE_EVENTS } from "./mock-data-timeline";

// ─── Appointments (5-day work week schedule) ──────────────────────

export type AppointmentStatus = "confirmed" | "pending" | "cancelled";

export interface Appointment {
  id: string;
  patientName: string;
  time: string;
  duration: 15 | 30 | 45 | 60;
  type: string;
  provider: string;
  status: AppointmentStatus;
  day: string;
}

export const MOCK_APPOINTMENTS: Appointment[] = [
  // Monday
  { id: "APT-001", patientName: "Eleanor Hartman", time: "08:30", duration: 30, type: "Diabetes Follow-Up", provider: "Dr. Sarah Chen", status: "confirmed", day: "Monday" },
  { id: "APT-002", patientName: "James Thornton", time: "09:00", duration: 45, type: "New Patient Intake", provider: "Dr. James Okafor", status: "confirmed", day: "Monday" },
  { id: "APT-003", patientName: "Priya Nair", time: "10:30", duration: 15, type: "Asthma Check-In", provider: "Dr. Sarah Chen", status: "confirmed", day: "Monday" },
  { id: "APT-004", patientName: "Marcus Webb", time: "11:00", duration: 60, type: "Cardiology Review", provider: "Dr. James Okafor", status: "confirmed", day: "Monday" },
  // Tuesday
  { id: "APT-005", patientName: "Sofia Reyes", time: "08:00", duration: 15, type: "Lab Result Review", provider: "Dr. James Okafor", status: "confirmed", day: "Tuesday" },
  { id: "APT-006", patientName: "David Kowalski", time: "09:30", duration: 60, type: "Cardiac Stress Review", provider: "Dr. Sarah Chen", status: "confirmed", day: "Tuesday" },
  { id: "APT-007", patientName: "Linda Prescott", time: "11:00", duration: 30, type: "Hypertension Management", provider: "Dr. Amara Diallo", status: "pending", day: "Tuesday" },
  { id: "APT-008", patientName: "Raymond Chu", time: "14:00", duration: 45, type: "CKD Monitoring", provider: "Dr. James Okafor", status: "confirmed", day: "Tuesday" },
  // Wednesday
  { id: "APT-009", patientName: "Fatima Al-Hassan", time: "09:00", duration: 30, type: "Migraine Consultation", provider: "Dr. Amara Diallo", status: "confirmed", day: "Wednesday" },
  { id: "APT-010", patientName: "Thomas Beaumont", time: "10:00", duration: 45, type: "COPD Assessment", provider: "Dr. Amara Diallo", status: "pending", day: "Wednesday" },
  { id: "APT-011", patientName: "Helen Morris", time: "11:30", duration: 30, type: "Preventive Screening", provider: "Dr. Sarah Chen", status: "confirmed", day: "Wednesday" },
  { id: "APT-012", patientName: "Carlos Mendez", time: "13:00", duration: 60, type: "New Patient Intake", provider: "Dr. Amara Diallo", status: "pending", day: "Wednesday" },
  // Thursday
  { id: "APT-013", patientName: "Eleanor Hartman", time: "08:30", duration: 15, type: "BP Check", provider: "Dr. Sarah Chen", status: "confirmed", day: "Thursday" },
  { id: "APT-014", patientName: "Marcus Webb", time: "09:00", duration: 30, type: "Medication Review", provider: "Dr. James Okafor", status: "confirmed", day: "Thursday" },
  { id: "APT-015", patientName: "Anita Patel", time: "10:00", duration: 45, type: "Prenatal Visit", provider: "Dr. Amara Diallo", status: "confirmed", day: "Thursday" },
  { id: "APT-016", patientName: "George Langley", time: "14:30", duration: 30, type: "Post-Procedure Follow-Up", provider: "Dr. James Okafor", status: "cancelled", day: "Thursday" },
  // Friday
  { id: "APT-017", patientName: "Sofia Reyes", time: "09:00", duration: 15, type: "Thyroid Level Review", provider: "Dr. James Okafor", status: "confirmed", day: "Friday" },
  { id: "APT-018", patientName: "David Kowalski", time: "10:00", duration: 30, type: "Lipid Panel Review", provider: "Dr. Sarah Chen", status: "confirmed", day: "Friday" },
  { id: "APT-019", patientName: "Raymond Chu", time: "11:00", duration: 45, type: "Nephrology Co-Manage", provider: "Dr. James Okafor", status: "pending", day: "Friday" },
  { id: "APT-020", patientName: "Fatima Al-Hassan", time: "13:00", duration: 30, type: "Anxiety Follow-Up", provider: "Dr. Amara Diallo", status: "confirmed", day: "Friday" },
];

// ─── Lab Results ──────────────────────────────────────────────────

export type LabStatus = "normal" | "high" | "low" | "critical";

export interface LabResult {
  id: string;
  test: string;
  value: string;
  unit: string;
  referenceRange: string;
  status: LabStatus;
  date: string;
}

export { MOCK_LAB_RESULTS } from "./mock-data-labs";

// ─── Providers ────────────────────────────────────────────────────

export interface Provider {
  id: string;
  name: string;
  specialty: string;
  credentials: string;
  rating: number;
  reviewCount: number;
  availability: string[];
}

export const MOCK_PROVIDERS: Provider[] = [
  {
    id: "PRV-001",
    name: "Dr. Sarah Chen",
    specialty: "Internal Medicine",
    credentials: "MD, FACP",
    rating: 4.9,
    reviewCount: 312,
    availability: ["Monday", "Tuesday", "Thursday", "Friday"],
  },
  {
    id: "PRV-002",
    name: "Dr. James Okafor",
    specialty: "Cardiology",
    credentials: "MD, FACC",
    rating: 4.8,
    reviewCount: 248,
    availability: ["Monday", "Tuesday", "Thursday", "Friday"],
  },
  {
    id: "PRV-003",
    name: "Dr. Amara Diallo",
    specialty: "Family Medicine",
    credentials: "MD, ABFM",
    rating: 4.7,
    reviewCount: 189,
    availability: ["Wednesday", "Thursday", "Friday"],
  },
  {
    id: "PRV-004",
    name: "Dr. Rachel Ng",
    specialty: "Endocrinology",
    credentials: "MD, PhD, FACE",
    rating: 4.9,
    reviewCount: 94,
    availability: ["Tuesday", "Wednesday"],
  },
];

// ─── Blog / Resource Posts ────────────────────────────────────────

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  readTime: number;
  category: string;
  content: string;
}

export { MOCK_BLOG_POSTS } from "./mock-data-blog-posts";

// ─── Demo Week (fixed anchor date — avoids hydration mismatch HS04) ─
export const DEMO_WEEK_START = '2025-06-09'; // Monday

const DAY_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
export type WeekDay = (typeof DAY_ORDER)[number];

export function getDemoWeekDates(offsetWeeks = 0): Record<WeekDay, string> {
  return Object.fromEntries(
    DAY_ORDER.map((day, i) => {
      const d = new Date(`${DEMO_WEEK_START}T00:00:00`);
      d.setDate(d.getDate() + i + offsetWeeks * 7);
      return [day, d.toISOString().split('T')[0]];
    })
  ) as Record<WeekDay, string>;
}

// ─── PHI Demo Patients (with protected identifiers for phi-masking page) ─
export interface PhiPatient {
  id: string;
  name: string;
  dob: string;
  mrn: string;
  condition: string;
  lastVisit: string;
  status: PatientStatus;
  address: string;
}

export { MOCK_PHI_PATIENTS } from "./mock-data-phi-patients";

// ─── Extended Provider Profile ────────────────────────────────────
export interface ProviderReview {
  patient: string;
  rating: number;
  text: string;
  date: string;
}

export interface ProviderProfile {
  id: string;
  name: string;
  specialty: string;
  credentials: string;
  rating: number;
  reviewCount: number;
  availability: string[];
  bio: string;
  education: string[];
  certifications: string[];
  email: string;
  phone: string;
  reviews: ProviderReview[];
}

export const MOCK_PROVIDER_PROFILES: ProviderProfile[] = [
  {
    id: 'PRV-001',
    name: 'Dr. Sarah Chen',
    specialty: 'Internal Medicine',
    credentials: 'MD, FACP',
    rating: 4.9,
    reviewCount: 312,
    availability: ['Monday', 'Tuesday', 'Thursday', 'Friday'],
    bio: 'Dr. Chen is a board-certified internist with over 15 years of experience in primary care and preventive medicine. She specializes in chronic disease management, hypertension, and diabetes care. Known for her patient-centered approach and commitment to evidence-based medicine, she integrates digital health tools to enhance care continuity.',
    education: [
      'MD: Lakeside School of Medicine (2006)',
      'Residency: Metro General Hospital, Internal Medicine (2009)',
      'Fellowship: Northern Medical Institute, Preventive Medicine (2011)',
    ],
    certifications: [
      'American Board of Internal Medicine (ABIM)',
      'Fellow, American College of Physicians (FACP)',
      'HIPAA Privacy & Security Certified',
      'Advanced Cardiac Life Support (ACLS)',
    ],
    email: 'dr.chen@example.com',
    phone: '(415) 533-0142',
    reviews: [
      {
        patient: 'Eleanor H.',
        rating: 5,
        text: 'Dr. Chen is incredibly thorough and explains everything in plain language. She genuinely listens and always ensures I understand my care plan.',
        date: '2024-11-01',
      },
      {
        patient: 'Marcus W.',
        rating: 5,
        text: `The best physician I have had in 20 years. Dr. Chen stays current with the latest research and her use of the ${SITE_CONFIG.name} portal makes follow-up effortless.`,
        date: '2024-10-14',
      },
      {
        patient: 'Sofia R.',
        rating: 4,
        text: 'Very knowledgeable and genuinely caring. Appointments sometimes run long but only because she is so thorough. Highly recommend.',
        date: '2024-09-22',
      },
    ],
  },
];

