/* DEMO_CONTENT
 * All dashboard data is fictional sample data for demonstration.
 * Replace with your real data sources before publishing.
 * See CUSTOMIZATION.md and DEMO_CONTENT.md for guidance.
 */

// ── Matter types ──────────────────────────────────────────────────────────────

export type MatterStatus = "Intake" | "Active" | "Review" | "Closing" | "Closed";
export type MatterType =
  | "Litigation"
  | "Corporate"
  | "IP"
  | "Family"
  | "Probate"
  | "Property"
  | "Employment"
  | "Regulatory";

export interface Matter {
  id: string;
  ref: string;
  name: string;
  client: string;
  type: MatterType;
  status: MatterStatus;
  partner: string;
  associate: string;
  opened: string;
  deadline: string;
  daysUntilDeadline: number;
  unbilledHours: number;
  totalFeeEstimate: number;
  billedToDate: number;
}

export const MATTERS: Matter[] = [
  {
    id: "m1",
    ref: "GV-2026-0124",
    name: "Harrison v. Meridian Corp",
    client: "Thomas Harrison",
    type: "Litigation",
    status: "Active",
    partner: "Eleanor Voss",
    associate: "James Okafor",
    opened: "Jan 14, 2026",
    deadline: "May 15, 2026",
    daysUntilDeadline: 12,
    unbilledHours: 6.5,
    totalFeeEstimate: 32000,
    billedToDate: 14500,
  },
  {
    id: "m2",
    ref: "GV-2026-0108",
    name: "Estate of R. Holloway",
    client: "Margaret Holloway",
    type: "Probate",
    status: "Review",
    partner: "Eleanor Voss",
    associate: "Priya Sharma",
    opened: "Jan 3, 2026",
    deadline: "Jun 1, 2026",
    daysUntilDeadline: 28,
    unbilledHours: 3.0,
    totalFeeEstimate: 8500,
    billedToDate: 5200,
  },
  {
    id: "m3",
    ref: "GV-2026-0089",
    name: "Blackwood Merger: NDA & SPA",
    client: "Blackwood Capital Group",
    type: "Corporate",
    status: "Active",
    partner: "Michael Torres",
    associate: "Nadia Christodoulou",
    opened: "Dec 18, 2025",
    deadline: "Jun 18, 2026",
    daysUntilDeadline: 45,
    unbilledHours: 12.0,
    totalFeeEstimate: 75000,
    billedToDate: 38000,
  },
  {
    id: "m4",
    ref: "GV-2026-0097",
    name: "Nguyen IP Portfolio Registration",
    client: "Nguyen Innovations Ltd",
    type: "IP",
    status: "Active",
    partner: "James Okafor",
    associate: "Tom Whitfield",
    opened: "Dec 29, 2025",
    deadline: "Jul 3, 2026",
    daysUntilDeadline: 60,
    unbilledHours: 4.5,
    totalFeeEstimate: 22000,
    billedToDate: 9800,
  },
  {
    id: "m5",
    ref: "GV-2025-0887",
    name: "Sinclair Employment Dispute",
    client: "Rebecca Sinclair",
    type: "Employment",
    status: "Intake",
    partner: "Eleanor Voss",
    associate: "Priya Sharma",
    opened: "Apr 28, 2026",
    deadline: "Aug 15, 2026",
    daysUntilDeadline: 103,
    unbilledHours: 1.0,
    totalFeeEstimate: 12000,
    billedToDate: 0,
  },
  {
    id: "m6",
    ref: "GV-2025-0801",
    name: "Park Residential Conveyance",
    client: "Daniel Park",
    type: "Property",
    status: "Closing",
    partner: "Michael Torres",
    associate: "Tom Whitfield",
    opened: "Nov 5, 2025",
    deadline: "May 20, 2026",
    daysUntilDeadline: 17,
    unbilledHours: 2.5,
    totalFeeEstimate: 6500,
    billedToDate: 5800,
  },
];

// ── Time entries ──────────────────────────────────────────────────────────────

export interface TimeEntry {
  id: string;
  date: string;
  matterId: string;
  matterName: string;
  description: string;
  hours: number;
  rate: number;
  billed: boolean;
  taskCode: string;
}

export const TIME_ENTRIES: TimeEntry[] = [
  { id: "t1", date: "May 3, 2026", matterId: "m1", matterName: "Harrison v. Meridian Corp", description: "Drafting witness statement: Day 2", hours: 2.5, rate: 285, billed: false, taskCode: "L110" },
  { id: "t2", date: "May 3, 2026", matterId: "m3", matterName: "Blackwood Merger: NDA & SPA", description: "Reviewing revised SPA draft from opposing counsel", hours: 3.0, rate: 320, billed: false, taskCode: "A106" },
  { id: "t3", date: "May 2, 2026", matterId: "m4", matterName: "Nguyen IP Portfolio Registration", description: "Filing USPTO trademark application", hours: 1.5, rate: 285, billed: false, taskCode: "C200" },
  { id: "t4", date: "May 2, 2026", matterId: "m2", matterName: "Estate of R. Holloway", description: "Reviewing probate inventory", hours: 1.0, rate: 250, billed: false, taskCode: "B110" },
  { id: "t5", date: "May 1, 2026", matterId: "m6", matterName: "Park Residential Conveyance", description: "Final search report review", hours: 0.75, rate: 250, billed: false, taskCode: "B110" },
  { id: "t6", date: "May 1, 2026", matterId: "m1", matterName: "Harrison v. Meridian Corp", description: "Client call: litigation strategy", hours: 0.5, rate: 285, billed: false, taskCode: "L120" },
  { id: "t7", date: "Apr 30, 2026", matterId: "m3", matterName: "Blackwood Merger: NDA & SPA", description: "Due diligence review: financial schedules", hours: 4.0, rate: 320, billed: true, taskCode: "A104" },
  { id: "t8", date: "Apr 30, 2026", matterId: "m5", matterName: "Sinclair Employment Dispute", description: "Initial client consultation", hours: 1.0, rate: 250, billed: false, taskCode: "L120" },
];

// ── Invoices ──────────────────────────────────────────────────────────────────

export type InvoiceStatus = "Draft" | "Sent" | "Paid" | "Overdue";

export interface Invoice {
  id: string;
  number: string;
  matterId: string;
  matterName: string;
  client: string;
  issued: string;
  due: string;
  amount: number;
  status: InvoiceStatus;
}

export const INVOICES: Invoice[] = [
  { id: "inv1", number: "INV-2026-0042", matterId: "m3", matterName: "Blackwood Merger: NDA & SPA", client: "Blackwood Capital Group", issued: "Apr 28, 2026", due: "May 28, 2026", amount: 12800, status: "Sent" },
  { id: "inv2", number: "INV-2026-0041", matterId: "m1", matterName: "Harrison v. Meridian Corp", client: "Thomas Harrison", issued: "Apr 15, 2026", due: "May 15, 2026", amount: 4275, status: "Overdue" },
  { id: "inv3", number: "INV-2026-0040", matterId: "m2", matterName: "Estate of R. Holloway", client: "Margaret Holloway", issued: "Apr 10, 2026", due: "May 10, 2026", amount: 2600, status: "Paid" },
  { id: "inv4", number: "INV-2026-0039", matterId: "m4", matterName: "Nguyen IP Portfolio Registration", client: "Nguyen Innovations Ltd", issued: "Apr 1, 2026", due: "May 1, 2026", amount: 3570, status: "Paid" },
  { id: "inv5", number: "INV-2026-0038", matterId: "m6", matterName: "Park Residential Conveyance", client: "Daniel Park", issued: "Mar 22, 2026", due: "Apr 22, 2026", amount: 2900, status: "Paid" },
  { id: "inv6", number: "INV-2026-0037", matterId: "m3", matterName: "Blackwood Merger: NDA & SPA", client: "Blackwood Capital Group", issued: "Mar 15, 2026", due: "Apr 14, 2026", amount: 9600, status: "Overdue" },
];

// ── Contacts ──────────────────────────────────────────────────────────────────

export interface Contact {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  type: "Client" | "Counsel" | "Expert" | "Court";
  matterCount: number;
  practiceAreas: string[];
  notes: string;
}

export const CONTACTS: Contact[] = [
  { id: "c1", name: "Thomas Harrison", company: "Self", email: "t.harrison@example.com", phone: "+44 7700 900100", type: "Client", matterCount: 2, practiceAreas: ["Litigation"], notes: "Referred by Blackwood Capital" },
  { id: "c2", name: "Margaret Holloway", company: "Self", email: "m.holloway@example.com", phone: "+44 7700 900200", type: "Client", matterCount: 1, practiceAreas: ["Probate", "Property"], notes: "Existing client, 3 prior matters" },
  { id: "c3", name: "Blackwood Capital Group", company: "Blackwood Capital Group", email: "legal@blackwood-capital.example.com", phone: "+44 20 7946 0000", type: "Client", matterCount: 3, practiceAreas: ["Corporate", "M&A"], notes: "Key client: annual retainer" },
  { id: "c4", name: "Nguyen Innovations Ltd", company: "Nguyen Innovations Ltd", email: "admin@nguyen-innovations.example.com", phone: "+44 7700 900400", type: "Client", matterCount: 1, practiceAreas: ["IP"], notes: "Startup: portfolio of 12 patents" },
  { id: "c5", name: "Rebecca Sinclair", company: "Sinclair Design Ltd", email: "r.sinclair@example.com", phone: "+44 7700 900500", type: "Client", matterCount: 1, practiceAreas: ["Employment"], notes: "New client: intake in progress" },
  { id: "c6", name: "Daniel Park", company: "Self", email: "d.park@example.com", phone: "+44 7700 900600", type: "Client", matterCount: 2, practiceAreas: ["Property"], notes: "" },
];

// ── Calendar events ─────────────────────────────────────────────────────────

export interface CalendarEvent {
  id: string;
  title: string;
  matterId: string;
  matterRef: string;
  date: string;
  time?: string;
  type: "Hearing" | "Deadline" | "Court Date" | "Meeting" | "Filing";
  location?: string;
}

export const CALENDAR_EVENTS: CalendarEvent[] = [
  { id: "e1", title: "Harrison: PTR Hearing", matterId: "m1", matterRef: "GV-2026-0124", date: "2026-05-15", time: "10:00", type: "Hearing", location: "Central Civil Court, Fictional City" },
  { id: "e2", title: "Park Conveyance: Exchange Deadline", matterId: "m6", matterRef: "GV-2025-0801", date: "2026-05-20", time: undefined, type: "Deadline" },
  { id: "e3", title: "Holloway Probate: Grant Application", matterId: "m2", matterRef: "GV-2026-0108", date: "2026-06-01", time: undefined, type: "Filing" },
  { id: "e4", title: "Blackwood SPA: Signing Meeting", matterId: "m3", matterRef: "GV-2026-0089", date: "2026-06-18", time: "14:00", type: "Meeting", location: "Central Business District, Demo City" }, // [CUSTOMISE: replace with your actual meeting location]
  { id: "e5", title: "Nguyen IP: USPTO Response Due", matterId: "m4", matterRef: "GV-2026-0097", date: "2026-07-03", time: undefined, type: "Deadline" },
  { id: "e6", title: "Sinclair Employment: ET1 Filing", matterId: "m5", matterRef: "GV-2025-0887", date: "2026-08-15", time: undefined, type: "Filing" },
];

// ── Activity feed ─────────────────────────────────────────────────────────────

export interface ActivityItem {
  id: string;
  type: "time" | "invoice" | "matter" | "document" | "note";
  description: string;
  matterName: string;
  user: string;
  time: string;
}

export const ACTIVITY: ActivityItem[] = [
  { id: "a1", type: "time", description: "Logged 2.5h: Drafting witness statement", matterName: "Harrison v. Meridian Corp", user: "James Okafor", time: "2h ago" },
  { id: "a2", type: "invoice", description: "Invoice INV-2026-0042 sent ($12,800)", matterName: "Blackwood Merger: NDA & SPA", user: "Eleanor Voss", time: "4h ago" },
  { id: "a3", type: "document", description: "Uploaded: SPA_Revised_Draft_v3.pdf", matterName: "Blackwood Merger: NDA & SPA", user: "Nadia Christodoulou", time: "5h ago" },
  { id: "a4", type: "matter", description: "Status changed: Active → Review", matterName: "Estate of R. Holloway", user: "Priya Sharma", time: "Yesterday" },
  { id: "a5", type: "time", description: "Logged 1.0h: Initial client consultation", matterName: "Sinclair Employment Dispute", user: "Priya Sharma", time: "Yesterday" },
  { id: "a6", type: "note", description: "Added conflict check note", matterName: "Sinclair Employment Dispute", user: "Eleanor Voss", time: "2 days ago" },
];
