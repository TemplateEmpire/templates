/* DEMO_CONTENT
 * Fictional patient records (names, MRNs, contact details, clinical data).
 * All entries are invented. Replace before production use — developers wiring
 * real PHI MUST swap this for a server-fetched, access-controlled source.
 */
import type { Patient } from "./mock-data";

export const MOCK_PATIENTS: Patient[] = [
  {
    id: "P-001",
    name: "Eleanor Hartman",
    age: 67,
    dob: "1957-03-14",
    condition: "Type 2 Diabetes, Hypertension",
    provider: "Dr. Sarah Chen",
    lastVisit: "2024-11-28",
    status: "active",
  },
  {
    id: "P-002",
    name: "Marcus Webb",
    age: 54,
    dob: "1970-07-22",
    condition: "Atrial Fibrillation",
    provider: "Dr. James Okafor",
    lastVisit: "2024-11-20",
    status: "critical",
  },
  {
    id: "P-003",
    name: "Priya Nair",
    age: 41,
    dob: "1983-01-09",
    condition: "Asthma, Seasonal Allergies",
    provider: "Dr. Sarah Chen",
    lastVisit: "2024-10-31",
    status: "active",
  },
  {
    id: "P-004",
    name: "Thomas Beaumont",
    age: 73,
    dob: "1951-11-30",
    condition: "COPD, Osteoarthritis",
    provider: "Dr. Amara Diallo",
    lastVisit: "2024-09-15",
    status: "inactive",
  },
  {
    id: "P-005",
    name: "Sofia Reyes",
    age: 29,
    dob: "1995-06-18",
    condition: "Hypothyroidism",
    provider: "Dr. James Okafor",
    lastVisit: "2024-11-05",
    status: "active",
  },
  {
    id: "P-006",
    name: "David Kowalski",
    age: 62,
    dob: "1962-09-04",
    condition: "Coronary Artery Disease, Hyperlipidemia",
    provider: "Dr. Sarah Chen",
    lastVisit: "2024-11-22",
    status: "critical",
  },
  {
    id: "P-007",
    name: "Fatima Al-Hassan",
    age: 38,
    dob: "1986-04-25",
    condition: "Migraine, Anxiety Disorder",
    provider: "Dr. Amara Diallo",
    lastVisit: "2024-10-12",
    status: "active",
  },
  {
    id: "P-008",
    name: "Raymond Chu",
    age: 58,
    dob: "1966-12-01",
    condition: "Chronic Kidney Disease Stage 3",
    provider: "Dr. James Okafor",
    lastVisit: "2024-11-18",
    status: "active",
  },
];

