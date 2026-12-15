import { AlertCircle, Check, Clock } from "lucide-react";

export const ACTIVE_FORMS = [
  { id: "F-001", title: "Annual Physical: Pre-Visit Questionnaire", due: "Due before June 15, 2025", status: "not-started" as const, progress: 0 },
  { id: "F-002", title: "Medication Review Form", due: "Due before June 15, 2025", status: "in-progress" as const, progress: 60 },
  { id: "F-003", title: "COVID-19 Screening", due: "Due before June 15, 2025", status: "completed" as const, progress: 100 },
];

export const COMPLETED_FORMS = [
  { id: "F-010", title: "New Patient Registration", completedDate: "Jan 8, 2025" },
  { id: "F-011", title: "Insurance Verification", completedDate: "Jan 8, 2025" },
];

export const SYMPTOM_OPTIONS = ["Chest pain", "Shortness of breath", "Dizziness", "Fatigue", "None"] as const;

export const STATUS_CONFIG = {
  "not-started": { label: "Not started", icon: AlertCircle, color: "text-muted-foreground", bg: "bg-muted" },
  "in-progress": { label: "In progress", icon: Clock, color: "text-accent-foreground", bg: "bg-accent/10" },
  completed: { label: "Completed", icon: Check, color: "text-primary", bg: "bg-primary/10" },
} as const;
