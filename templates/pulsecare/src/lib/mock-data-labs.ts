/* DEMO_CONTENT
 * Fictional lab-result fixtures used to populate dashboard / portal widgets.
 * All values are illustrative. Replace before production use.
 */
import type { LabResult } from "./mock-data";

export const MOCK_LAB_RESULTS: LabResult[] = [
  {
    id: "LAB-001",
    test: "HbA1c",
    value: "7.1",
    unit: "%",
    referenceRange: "< 5.7 (normal), < 7.0 (diabetic target)",
    status: "high",
    date: "2024-11-20",
  },
  {
    id: "LAB-002",
    test: "Fasting Glucose",
    value: "118",
    unit: "mg/dL",
    referenceRange: "70–99",
    status: "high",
    date: "2024-11-20",
  },
  {
    id: "LAB-003",
    test: "LDL Cholesterol",
    value: "94",
    unit: "mg/dL",
    referenceRange: "< 100 (optimal)",
    status: "normal",
    date: "2024-10-10",
  },
  {
    id: "LAB-004",
    test: "HDL Cholesterol",
    value: "52",
    unit: "mg/dL",
    referenceRange: "> 40 (men), > 50 (women)",
    status: "normal",
    date: "2024-10-10",
  },
  {
    id: "LAB-005",
    test: "Creatinine",
    value: "0.92",
    unit: "mg/dL",
    referenceRange: "0.7–1.2",
    status: "normal",
    date: "2024-11-20",
  },
  {
    id: "LAB-006",
    test: "eGFR",
    value: "78",
    unit: "mL/min/1.73m²",
    referenceRange: "> 60",
    status: "normal",
    date: "2024-11-20",
  },
  {
    id: "LAB-007",
    test: "Microalbumin/Creatinine Ratio",
    value: "28",
    unit: "mg/g",
    referenceRange: "< 30",
    status: "normal",
    date: "2024-06-05",
  },
  {
    id: "LAB-008",
    test: "TSH",
    value: "6.8",
    unit: "mIU/L",
    referenceRange: "0.4–4.0",
    status: "critical",
    date: "2024-11-15",
  },
];

