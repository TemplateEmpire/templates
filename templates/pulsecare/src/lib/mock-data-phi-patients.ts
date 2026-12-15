/* DEMO_CONTENT
 * Fictional PHI patient records for the PHI-masking demo. All names, MRNs,
 * and clinical details are invented. Replace before production use — developers
 * wiring real PHI MUST swap this for a server-fetched, access-controlled source.
 */
import type { PhiPatient } from "./mock-data";

export const MOCK_PHI_PATIENTS: PhiPatient[] = [
  {
    id: 'PHI-001',
    name: 'Eleanor Hartman',
    dob: '1957-03-14',
    mrn: 'MRN-4821',
    condition: 'Type 2 Diabetes, Hypertension',
    lastVisit: '2024-11-28',
    status: 'active',
    address: '742 Evergreen Terrace, Springfield, IL 62701',
  },
  {
    id: 'PHI-002',
    name: 'Marcus Webb',
    dob: '1970-07-22',
    mrn: 'MRN-5934',
    condition: 'Atrial Fibrillation',
    lastVisit: '2024-11-20',
    status: 'critical',
    address: '123 Oak Street, Chicago, IL 60601',
  },
  {
    id: 'PHI-003',
    name: 'Priya Nair',
    dob: '1983-01-09',
    mrn: 'MRN-3377',
    condition: 'Asthma, Seasonal Allergies',
    lastVisit: '2024-10-31',
    status: 'active',
    address: '456 Maple Avenue, Naperville, IL 60540',
  },
  {
    id: 'PHI-004',
    name: 'Thomas Beaumont',
    dob: '1951-11-30',
    mrn: 'MRN-2258',
    condition: 'COPD, Osteoarthritis',
    lastVisit: '2024-09-15',
    status: 'inactive',
    address: '789 Pine Road, Evanston, IL 60201',
  },
  {
    id: 'PHI-005',
    name: 'Sofia Reyes',
    dob: '1995-06-18',
    mrn: 'MRN-6612',
    condition: 'Hypothyroidism',
    lastVisit: '2024-11-05',
    status: 'active',
    address: '321 Elm Court, Schaumburg, IL 60173',
  },
];

