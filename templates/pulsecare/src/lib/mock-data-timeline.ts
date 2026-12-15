/* DEMO_CONTENT
 * Fictional clinical timeline events (visits, labs, medications, vitals)
 * used to populate the patient health-timeline view. All entries are
 * invented. Replace before production use.
 */
import type { TimelineEvent } from "./mock-data";

export const MOCK_TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: "TL-001",
    date: "2024-11-28",
    type: "visit",
    title: "Quarterly Diabetes Review",
    description: "HbA1c improved to 7.1%. Medication dosage adjusted. Diet and exercise plan reinforced.",
    provider: "Dr. Sarah Chen",
    status: "completed",
  },
  {
    id: "TL-002",
    date: "2024-11-20",
    type: "lab",
    title: "Comprehensive Metabolic Panel",
    description: "Fasting glucose: 118 mg/dL (borderline). Creatinine: 0.92 mg/dL (normal). eGFR: 78 mL/min.",
    provider: "Northbeam Reference Lab",
    status: "resulted",
  },
  {
    id: "TL-003",
    date: "2024-11-07",
    type: "vital",
    title: "Remote Vital Sign Submission",
    description: "Patient submitted home BP reading via patient portal: 118/74 mmHg. Pulse: 69 bpm.",
    provider: "Patient Self-Report",
    status: "reviewed",
  },
  {
    id: "TL-004",
    date: "2024-10-31",
    type: "medication",
    title: "Metformin Dose Increase",
    description: "Metformin extended-release increased from 1000 mg to 1500 mg daily based on glycemic trends.",
    provider: "Dr. Sarah Chen",
    status: "active",
  },
  {
    id: "TL-005",
    date: "2024-10-10",
    type: "lab",
    title: "HbA1c & Lipid Panel",
    description: "HbA1c: 7.3% (improved from 7.8%). LDL: 94 mg/dL. HDL: 52 mg/dL. Total cholesterol: 176 mg/dL.",
    provider: "Helio Path Diagnostics",
    status: "resulted",
  },
  {
    id: "TL-006",
    date: "2024-09-12",
    type: "visit",
    title: "Blood Pressure Follow-Up",
    description: "BP trending down with lifestyle modifications. Continue current antihypertensive regimen.",
    provider: "Dr. Sarah Chen",
    status: "completed",
  },
  {
    id: "TL-007",
    date: "2024-08-15",
    type: "note",
    title: "Telehealth Consultation",
    description: "Patient reports improved energy levels and reduced polyuria. Foot exam completed via video. No concerning findings.",
    provider: "Dr. Sarah Chen",
    status: "completed",
  },
  {
    id: "TL-008",
    date: "2024-07-22",
    type: "medication",
    title: "Lisinopril Prescribed",
    description: "Lisinopril 10 mg daily initiated for blood pressure control. Patient counseled on ACE inhibitor side effects.",
    provider: "Dr. Sarah Chen",
    status: "active",
  },
  {
    id: "TL-009",
    date: "2024-06-05",
    type: "lab",
    title: "Urinalysis with Microalbumin",
    description: "Microalbumin/creatinine ratio: 28 mg/g. Borderline: repeat in 3 months. Urine culture negative.",
    provider: "Helio Path Diagnostics",
    status: "resulted",
  },
  {
    id: "TL-010",
    date: "2024-05-02",
    type: "visit",
    title: "Annual Wellness Visit",
    description: "Comprehensive annual exam. Referral placed for ophthalmology for diabetic eye screening. Flu vaccine administered.",
    provider: "Dr. Sarah Chen",
    status: "completed",
  },
];

