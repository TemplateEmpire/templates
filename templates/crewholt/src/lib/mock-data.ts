/* DEMO_CONTENT
 * Mock employee / org-chart / payroll / benefits / leave / review
 * fixtures used to populate dashboard widgets. All names, emails,
 * salaries, performance ratings, and timeline entries are fictional.
 * Replace with a real HRIS API before production use — emails here
 * are placeholder fixtures, not live mailboxes.
 */

// ─── Employee Data ────────────────────────────────────────────────────────────

export type EmployeeStatus = "active" | "away" | "on-leave" | "remote";
export type Department = "Engineering" | "Design" | "Product" | "Marketing" | "Sales" | "HR" | "Finance" | "Legal";

export interface Employee {
  id: string;
  name: string;
  initials: string;
  role: string;
  department: Department;
  location: string;
  status: EmployeeStatus;
  joinDate: string;
  email: string;
  reportsTo: string | null;
  avatarColor: string; // CSS custom property reference
}

export const employees: Employee[] = [
  // ── Engineering (16) ────────────────────────────────────────────────────
  {
    id: "emp-001",
    name: "Sarah Mitchell",
    initials: "SM",
    role: "VP of Engineering",
    department: "Engineering",
    location: "San Francisco, CA",
    status: "active",
    joinDate: "2021-03-15",
    email: "sarah.mitchell@crewholt.example",
    reportsTo: null,
    avatarColor: "var(--brand-rose)",
  },
  {
    id: "emp-004",
    name: "Marcus Chen",
    initials: "MC",
    role: "Staff Engineer",
    department: "Engineering",
    location: "Austin, TX",
    status: "remote",
    joinDate: "2021-08-23",
    email: "marcus.chen@crewholt.example",
    reportsTo: "emp-001",
    avatarColor: "var(--status-active)",
  },
  {
    id: "emp-006",
    name: "Liam Torres",
    initials: "LT",
    role: "Frontend Engineer",
    department: "Engineering",
    location: "Miami, FL",
    status: "on-leave",
    joinDate: "2023-01-09",
    email: "liam.torres@crewholt.example",
    reportsTo: "emp-004",
    avatarColor: "var(--brand-coral)",
  },
  {
    id: "emp-010",
    name: "Tom Nakamura",
    initials: "TN",
    role: "Backend Engineer",
    department: "Engineering",
    location: "Portland, OR",
    status: "active",
    joinDate: "2023-04-17",
    email: "tom.nakamura@crewholt.example",
    reportsTo: "emp-001",
    avatarColor: "var(--brand-coral)",
  },
  {
    id: "emp-012",
    name: "Raj Gupta",
    initials: "RG",
    role: "Data Engineer",
    department: "Engineering",
    location: "Bangalore, IN",
    status: "remote",
    joinDate: "2023-07-10",
    email: "raj.gupta@crewholt.example",
    reportsTo: "emp-001",
    avatarColor: "var(--status-active)",
  },
  {
    id: "emp-013",
    name: "Mei-Lin Zhang",
    initials: "MZ",
    role: "Senior Backend Engineer",
    department: "Engineering",
    location: "Shanghai, CN",
    status: "remote",
    joinDate: "2022-04-04",
    email: "meilin.zhang@crewholt.example",
    reportsTo: "emp-001",
    avatarColor: "var(--brand-rose)",
  },
  {
    id: "emp-014",
    name: "Kwame Acheampong",
    initials: "KA",
    role: "Platform Engineer",
    department: "Engineering",
    location: "Accra, GH",
    status: "remote",
    joinDate: "2022-11-28",
    email: "kwame.acheampong@crewholt.example",
    reportsTo: "emp-004",
    avatarColor: "var(--status-away)",
  },
  {
    id: "emp-015",
    name: "Yuki Tanaka",
    initials: "YT",
    role: "Mobile Engineer",
    department: "Engineering",
    location: "Tokyo, JP",
    status: "active",
    joinDate: "2023-02-13",
    email: "yuki.tanaka@crewholt.example",
    reportsTo: "emp-004",
    avatarColor: "var(--brand-coral)",
  },
  {
    id: "emp-016",
    name: "Anika Fischer",
    initials: "AF",
    role: "Site Reliability Engineer",
    department: "Engineering",
    location: "Munich, DE",
    status: "active",
    joinDate: "2022-08-15",
    email: "anika.fischer@crewholt.example",
    reportsTo: "emp-001",
    avatarColor: "var(--status-active)",
  },
  {
    id: "emp-017",
    name: "Tomas Yáñez",
    initials: "TY",
    role: "Frontend Engineer",
    department: "Engineering",
    location: "Barcelona, ES",
    status: "remote",
    joinDate: "2023-09-25",
    email: "tomas.yanez@crewholt.example",
    reportsTo: "emp-004",
    avatarColor: "var(--brand-rose)",
  },
  {
    id: "emp-018",
    name: "Jonas Weber",
    initials: "JW",
    role: "Security Engineer",
    department: "Engineering",
    location: "Berlin, DE",
    status: "active",
    joinDate: "2022-06-08",
    email: "jonas.weber@crewholt.example",
    reportsTo: "emp-001",
    avatarColor: "var(--brand-coral)",
  },
  {
    id: "emp-019",
    name: "Ana Costa",
    initials: "AC",
    role: "QA Engineer",
    department: "Engineering",
    location: "Lisbon, PT",
    status: "active",
    joinDate: "2023-05-02",
    email: "ana.costa@crewholt.example",
    reportsTo: "emp-004",
    avatarColor: "var(--status-away)",
  },
  {
    id: "emp-020",
    name: "Léa Dubois",
    initials: "LD",
    role: "ML Engineer",
    department: "Engineering",
    location: "Paris, FR",
    status: "active",
    joinDate: "2023-01-30",
    email: "lea.dubois@crewholt.example",
    reportsTo: "emp-001",
    avatarColor: "var(--status-active)",
  },
  {
    id: "emp-021",
    name: "Hiroshi Sato",
    initials: "HS",
    role: "Engineering Manager",
    department: "Engineering",
    location: "Osaka, JP",
    status: "active",
    joinDate: "2021-06-21",
    email: "hiroshi.sato@crewholt.example",
    reportsTo: "emp-001",
    avatarColor: "var(--brand-rose)",
  },
  {
    id: "emp-022",
    name: "Nadia Hassan",
    initials: "NH",
    role: "DevOps Engineer",
    department: "Engineering",
    location: "Cairo, EG",
    status: "remote",
    joinDate: "2022-12-12",
    email: "nadia.hassan@crewholt.example",
    reportsTo: "emp-021",
    avatarColor: "var(--brand-coral)",
  },
  {
    id: "emp-023",
    name: "Oliver Hayes",
    initials: "OH",
    role: "Full-Stack Engineer",
    department: "Engineering",
    location: "Manchester, UK",
    status: "active",
    joinDate: "2024-01-22",
    email: "oliver.hayes@crewholt.example",
    reportsTo: "emp-004",
    avatarColor: "var(--status-away)",
  },

  // ── Design (5) ──────────────────────────────────────────────────────────
  {
    id: "emp-003",
    name: "Priya Sharma",
    initials: "PS",
    role: "Head of Design",
    department: "Design",
    location: "New York, NY",
    status: "active",
    joinDate: "2020-11-01",
    email: "priya.sharma@crewholt.example",
    reportsTo: null,
    avatarColor: "var(--status-away)",
  },
  {
    id: "emp-002",
    name: "James Okonkwo",
    initials: "JO",
    role: "Senior Product Designer",
    department: "Design",
    location: "London, UK",
    status: "active",
    joinDate: "2022-07-01",
    email: "james.okonkwo@crewholt.example",
    reportsTo: "emp-003",
    avatarColor: "var(--brand-coral)",
  },
  {
    id: "emp-024",
    name: "Lucia Mendoza",
    initials: "LM",
    role: "Product Designer",
    department: "Design",
    location: "Mexico City, MX",
    status: "active",
    joinDate: "2023-06-19",
    email: "lucia.mendoza@crewholt.example",
    reportsTo: "emp-003",
    avatarColor: "var(--brand-rose)",
  },
  {
    id: "emp-025",
    name: "Idris Bello",
    initials: "IB",
    role: "UX Researcher",
    department: "Design",
    location: "Lagos, NG",
    status: "remote",
    joinDate: "2023-03-07",
    email: "idris.bello@crewholt.example",
    reportsTo: "emp-003",
    avatarColor: "var(--status-active)",
  },
  {
    id: "emp-026",
    name: "Hana Petrova",
    initials: "HP",
    role: "Brand Designer",
    department: "Design",
    location: "Prague, CZ",
    status: "active",
    joinDate: "2022-09-12",
    email: "hana.petrova@crewholt.example",
    reportsTo: "emp-003",
    avatarColor: "var(--brand-coral)",
  },

  // ── Product (5) ─────────────────────────────────────────────────────────
  {
    id: "emp-005",
    name: "Aisha Patel",
    initials: "AP",
    role: "Head of Product",
    department: "Product",
    location: "Chicago, IL",
    status: "active",
    joinDate: "2022-02-14",
    email: "aisha.patel@crewholt.example",
    reportsTo: null,
    avatarColor: "var(--brand-rose)",
  },
  {
    id: "emp-027",
    name: "Daniel Park",
    initials: "DP2",
    role: "Senior Product Manager",
    department: "Product",
    location: "Seoul, KR",
    status: "active",
    joinDate: "2022-05-11",
    email: "daniel.park@crewholt.example",
    reportsTo: "emp-005",
    avatarColor: "var(--brand-coral)",
  },
  {
    id: "emp-028",
    name: "Priya Nair",
    initials: "PN",
    role: "Product Manager",
    department: "Product",
    location: "Mumbai, IN",
    status: "remote",
    joinDate: "2023-08-04",
    email: "priya.nair@crewholt.example",
    reportsTo: "emp-005",
    avatarColor: "var(--status-away)",
  },
  {
    id: "emp-029",
    name: "Sofia Andersen",
    initials: "SA",
    role: "Product Operations Lead",
    department: "Product",
    location: "Copenhagen, DK",
    status: "active",
    joinDate: "2022-10-17",
    email: "sofia.andersen@crewholt.example",
    reportsTo: "emp-005",
    avatarColor: "var(--status-active)",
  },
  {
    id: "emp-030",
    name: "James Holloway",
    initials: "JH",
    role: "Technical Product Manager",
    department: "Product",
    location: "Dublin, IE",
    status: "active",
    joinDate: "2023-11-13",
    email: "james.holloway@crewholt.example",
    reportsTo: "emp-005",
    avatarColor: "var(--brand-rose)",
  },

  // ── Sales (8) ───────────────────────────────────────────────────────────
  {
    id: "emp-008",
    name: "David Park",
    initials: "DP",
    role: "Sales Director",
    department: "Sales",
    location: "Seattle, WA",
    status: "away",
    joinDate: "2020-09-01",
    email: "david.park@crewholt.example",
    reportsTo: null,
    avatarColor: "var(--status-active)",
  },
  {
    id: "emp-031",
    name: "Marcus Reid",
    initials: "MR",
    role: "Enterprise AE",
    department: "Sales",
    location: "New York, NY",
    status: "active",
    joinDate: "2021-10-25",
    email: "marcus.reid@crewholt.example",
    reportsTo: "emp-008",
    avatarColor: "var(--brand-rose)",
  },
  {
    id: "emp-032",
    name: "Amara Osei",
    initials: "AO",
    role: "Account Executive",
    department: "Sales",
    location: "Boston, MA",
    status: "active",
    joinDate: "2022-04-19",
    email: "amara.osei@crewholt.example",
    reportsTo: "emp-008",
    avatarColor: "var(--brand-coral)",
  },
  {
    id: "emp-033",
    name: "Isaac Romero",
    initials: "IR",
    role: "SDR Manager",
    department: "Sales",
    location: "Madrid, ES",
    status: "active",
    joinDate: "2022-08-30",
    email: "isaac.romero@crewholt.example",
    reportsTo: "emp-008",
    avatarColor: "var(--status-away)",
  },
  {
    id: "emp-034",
    name: "Sarah Whitmore",
    initials: "SW",
    role: "Customer Success Lead",
    department: "Sales",
    location: "Toronto, CA",
    status: "active",
    joinDate: "2021-12-14",
    email: "sarah.whitmore@crewholt.example",
    reportsTo: "emp-008",
    avatarColor: "var(--status-active)",
  },
  {
    id: "emp-035",
    name: "Tyler Brooks",
    initials: "TB",
    role: "Account Executive",
    department: "Sales",
    location: "Austin, TX",
    status: "active",
    joinDate: "2023-07-18",
    email: "tyler.brooks@crewholt.example",
    reportsTo: "emp-008",
    avatarColor: "var(--brand-rose)",
  },
  {
    id: "emp-036",
    name: "Olivia Bennett",
    initials: "OB",
    role: "SDR",
    department: "Sales",
    location: "Denver, CO",
    status: "active",
    joinDate: "2024-02-05",
    email: "olivia.bennett@crewholt.example",
    reportsTo: "emp-033",
    avatarColor: "var(--brand-coral)",
  },
  {
    id: "emp-037",
    name: "Lukas Novak",
    initials: "LN",
    role: "Partnerships Manager",
    department: "Sales",
    location: "Vienna, AT",
    status: "remote",
    joinDate: "2023-04-29",
    email: "lukas.novak@crewholt.example",
    reportsTo: "emp-008",
    avatarColor: "var(--status-away)",
  },

  // ── Marketing (6) ───────────────────────────────────────────────────────
  {
    id: "emp-007",
    name: "Nina Kowalski",
    initials: "NK",
    role: "Head of Marketing",
    department: "Marketing",
    location: "Berlin, DE",
    status: "active",
    joinDate: "2021-05-17",
    email: "nina.kowalski@crewholt.example",
    reportsTo: null,
    avatarColor: "var(--status-away)",
  },
  {
    id: "emp-038",
    name: "Rohan Mehta",
    initials: "RM",
    role: "Content Marketing Lead",
    department: "Marketing",
    location: "Bangalore, IN",
    status: "remote",
    joinDate: "2022-07-22",
    email: "rohan.mehta@crewholt.example",
    reportsTo: "emp-007",
    avatarColor: "var(--brand-rose)",
  },
  {
    id: "emp-039",
    name: "Camille Laurent",
    initials: "CL",
    role: "Demand Generation Manager",
    department: "Marketing",
    location: "Lyon, FR",
    status: "active",
    joinDate: "2023-01-16",
    email: "camille.laurent@crewholt.example",
    reportsTo: "emp-007",
    avatarColor: "var(--brand-coral)",
  },
  {
    id: "emp-040",
    name: "Noah Schulte",
    initials: "NS",
    role: "Lifecycle Marketer",
    department: "Marketing",
    location: "Amsterdam, NL",
    status: "active",
    joinDate: "2023-05-23",
    email: "noah.schulte@crewholt.example",
    reportsTo: "emp-007",
    avatarColor: "var(--status-active)",
  },
  {
    id: "emp-041",
    name: "Ines Moreira",
    initials: "IM",
    role: "Product Marketing Manager",
    department: "Marketing",
    location: "Porto, PT",
    status: "active",
    joinDate: "2022-11-07",
    email: "ines.moreira@crewholt.example",
    reportsTo: "emp-007",
    avatarColor: "var(--status-away)",
  },
  {
    id: "emp-042",
    name: "Diego Salazar",
    initials: "DS",
    role: "Brand & Comms Manager",
    department: "Marketing",
    location: "Buenos Aires, AR",
    status: "remote",
    joinDate: "2024-03-12",
    email: "diego.salazar@crewholt.example",
    reportsTo: "emp-007",
    avatarColor: "var(--brand-rose)",
  },

  // ── HR (4) ──────────────────────────────────────────────────────────────
  {
    id: "emp-009",
    name: "Fatima Al-Hassan",
    initials: "FA",
    role: "HR Manager",
    department: "HR",
    location: "Toronto, CA",
    status: "active",
    joinDate: "2022-10-03",
    email: "fatima.alhassan@crewholt.example",
    reportsTo: null,
    avatarColor: "var(--brand-rose)",
  },
  {
    id: "emp-043",
    name: "Tom Kerr",
    initials: "TK",
    role: "People Operations Specialist",
    department: "HR",
    location: "Edinburgh, UK",
    status: "active",
    joinDate: "2023-02-27",
    email: "tom.kerr@crewholt.example",
    reportsTo: "emp-009",
    avatarColor: "var(--brand-coral)",
  },
  {
    id: "emp-044",
    name: "Mariana Silva",
    initials: "MS",
    role: "Talent Acquisition Partner",
    department: "HR",
    location: "São Paulo, BR",
    status: "remote",
    joinDate: "2023-09-08",
    email: "mariana.silva@crewholt.example",
    reportsTo: "emp-009",
    avatarColor: "var(--status-away)",
  },
  {
    id: "emp-045",
    name: "Karim Boutros",
    initials: "KB",
    role: "Learning & Development Lead",
    department: "HR",
    location: "Beirut, LB",
    status: "active",
    joinDate: "2024-01-08",
    email: "karim.boutros@crewholt.example",
    reportsTo: "emp-009",
    avatarColor: "var(--status-active)",
  },

  // ── Finance (4) ─────────────────────────────────────────────────────────
  {
    id: "emp-011",
    name: "Clara Dubois",
    initials: "CD",
    role: "Finance Manager",
    department: "Finance",
    location: "Paris, FR",
    status: "active",
    joinDate: "2021-12-06",
    email: "clara.dubois@crewholt.example",
    reportsTo: null,
    avatarColor: "var(--status-away)",
  },
  {
    id: "emp-046",
    name: "Henrik Lindqvist",
    initials: "HL",
    role: "FP&A Lead",
    department: "Finance",
    location: "Stockholm, SE",
    status: "active",
    joinDate: "2022-12-19",
    email: "henrik.lindqvist@crewholt.example",
    reportsTo: "emp-011",
    avatarColor: "var(--brand-rose)",
  },
  {
    id: "emp-047",
    name: "Aiyana Begay",
    initials: "AB",
    role: "Accounts Manager",
    department: "Finance",
    location: "Phoenix, AZ",
    status: "active",
    joinDate: "2023-10-11",
    email: "aiyana.begay@crewholt.example",
    reportsTo: "emp-011",
    avatarColor: "var(--brand-coral)",
  },
  {
    id: "emp-048",
    name: "Wei-Chen Lu",
    initials: "WL",
    role: "Payroll Specialist",
    department: "Finance",
    location: "Taipei, TW",
    status: "remote",
    joinDate: "2024-02-19",
    email: "weichen.lu@crewholt.example",
    reportsTo: "emp-011",
    avatarColor: "var(--status-active)",
  },

  // ── Legal (2) ───────────────────────────────────────────────────────────
  {
    id: "emp-049",
    name: "Rebecca Ostrowski",
    initials: "RO",
    role: "General Counsel",
    department: "Legal",
    location: "Washington, DC",
    status: "active",
    joinDate: "2022-03-21",
    email: "rebecca.ostrowski@crewholt.example",
    reportsTo: null,
    avatarColor: "var(--brand-rose)",
  },
  {
    id: "emp-050",
    name: "Mahmoud Saleh",
    initials: "MSa",
    role: "Privacy & Compliance Counsel",
    department: "Legal",
    location: "Dubai, AE",
    status: "active",
    joinDate: "2023-07-04",
    email: "mahmoud.saleh@crewholt.example",
    reportsTo: "emp-049",
    avatarColor: "var(--brand-coral)",
  },
];

/**
 * Headcount constant — used by KPI tiles, enrollment-percent
 * denominators, and payroll totals to stay in sync with `employees[]`.
 */
export const HEADCOUNT = employees.length;

// ─── Leave Requests ───────────────────────────────────────────────────────────

export type LeaveType = "vacation" | "sick" | "parental" | "personal" | "bereavement";
export type LeaveStatus = "approved" | "pending" | "rejected";

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  initials: string;
  type: LeaveType;
  status: LeaveStatus;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
}

export const leaveRequests: LeaveRequest[] = [
  {
    id: "leave-001",
    employeeId: "emp-006",
    employeeName: "Liam Torres",
    initials: "LT",
    type: "parental",
    status: "approved",
    startDate: "2026-03-01",
    endDate: "2026-05-31",
    days: 65,
    reason: "Paternity leave, new baby!",
  },
  {
    id: "leave-002",
    employeeId: "emp-002",
    employeeName: "James Okonkwo",
    initials: "JO",
    type: "vacation",
    status: "approved",
    startDate: "2026-03-18",
    endDate: "2026-03-25",
    days: 5,
    reason: "Spring break travel",
  },
  {
    id: "leave-003",
    employeeId: "emp-008",
    employeeName: "David Park",
    initials: "DP",
    type: "sick",
    status: "approved",
    startDate: "2026-03-10",
    endDate: "2026-03-12",
    days: 3,
    reason: "Flu recovery",
  },
  {
    id: "leave-004",
    employeeId: "emp-007",
    employeeName: "Nina Kowalski",
    initials: "NK",
    type: "personal",
    status: "pending",
    startDate: "2026-03-27",
    endDate: "2026-03-28",
    days: 2,
    reason: "Family visit",
  },
  {
    id: "leave-005",
    employeeId: "emp-010",
    employeeName: "Tom Nakamura",
    initials: "TN",
    type: "vacation",
    status: "pending",
    startDate: "2026-04-07",
    endDate: "2026-04-11",
    days: 5,
    reason: "Japan trip",
  },
];

// ─── Performance Reviews ──────────────────────────────────────────────────────

export interface ReviewCycle {
  id: string;
  title: string;
  period: string;
  status: "in-progress" | "complete" | "upcoming";
  completionRate: number;
}

export interface CompetencyScore {
  name: string;
  score: number; // 0–5
}

export interface PerformanceReview {
  id: string;
  employeeId: string;
  employeeName: string;
  initials: string;
  role: string;
  cycleId: string;
  overallScore: number;
  competencies: CompetencyScore[];
  status: "draft" | "submitted" | "complete";
  reviewer: string;
}

export const reviewCycles: ReviewCycle[] = [
  {
    id: "cycle-001",
    title: "Q1 2026 Mid-Year Review",
    period: "Jan – Mar 2026",
    status: "in-progress",
    completionRate: 62,
  },
  {
    id: "cycle-002",
    title: "2025 Annual Review",
    period: "Jan – Dec 2025",
    status: "complete",
    completionRate: 100,
  },
  {
    id: "cycle-003",
    title: "Q3 2026 Mid-Year Review",
    period: "Jul – Sep 2026",
    status: "upcoming",
    completionRate: 0,
  },
];

export const performanceReviews: PerformanceReview[] = [
  {
    id: "rev-001",
    employeeId: "emp-004",
    employeeName: "Marcus Chen",
    initials: "MC",
    role: "Staff Engineer",
    cycleId: "cycle-001",
    overallScore: 4.4,
    competencies: [
      { name: "Technical Skill", score: 5 },
      { name: "Collaboration", score: 4 },
      { name: "Communication", score: 4 },
      { name: "Initiative", score: 5 },
      { name: "Delivery", score: 4 },
    ],
    status: "complete",
    reviewer: "Sarah Mitchell",
  },
  {
    id: "rev-002",
    employeeId: "emp-002",
    employeeName: "James Okonkwo",
    initials: "JO",
    role: "Senior Product Designer",
    cycleId: "cycle-001",
    overallScore: 4.8,
    competencies: [
      { name: "Technical Skill", score: 5 },
      { name: "Collaboration", score: 5 },
      { name: "Communication", score: 5 },
      { name: "Initiative", score: 4 },
      { name: "Delivery", score: 5 },
    ],
    status: "complete",
    reviewer: "Priya Sharma",
  },
  {
    id: "rev-003",
    employeeId: "emp-010",
    employeeName: "Tom Nakamura",
    initials: "TN",
    role: "Backend Engineer",
    cycleId: "cycle-001",
    overallScore: 3.8,
    competencies: [
      { name: "Technical Skill", score: 4 },
      { name: "Collaboration", score: 4 },
      { name: "Communication", score: 3 },
      { name: "Initiative", score: 4 },
      { name: "Delivery", score: 4 },
    ],
    status: "submitted",
    reviewer: "Sarah Mitchell",
  },
];

// ─── Recruitment Candidates ───────────────────────────────────────────────────

export type KanbanStage =
  | "applied"
  | "screening"
  | "interview"
  | "offer"
  | "hired";

export interface Candidate {
  id: string;
  name: string;
  initials: string;
  role: string;
  department: Department;
  stage: KanbanStage;
  appliedDate: string;
  source: string;
  location: string;
}

export const candidates: Candidate[] = [
  { id: "c-001", name: "Elena Vasquez", initials: "EV", role: "Senior Frontend Engineer", department: "Engineering", stage: "hired", appliedDate: "2026-02-01", source: "Job board", location: "Barcelona, ES" },
  { id: "c-002", name: "Yuki Tanaka", initials: "YT", role: "UX Researcher", department: "Design", stage: "offer", appliedDate: "2026-02-12", source: "Referral", location: "Tokyo, JP" },
  { id: "c-003", name: "Omar Farouk", initials: "OF", role: "DevOps Engineer", department: "Engineering", stage: "interview", appliedDate: "2026-02-20", source: "Careers page", location: "Cairo, EG" },
  { id: "c-004", name: "Sofia Andersen", initials: "SA", role: "Product Manager", department: "Product", stage: "interview", appliedDate: "2026-02-22", source: "Job board", location: "Copenhagen, DK" },
  { id: "c-005", name: "Kwame Acheampong", initials: "KA", role: "Data Analyst", department: "Finance", stage: "screening", appliedDate: "2026-03-01", source: "Careers page", location: "Accra, GH" },
  { id: "c-006", name: "Mei-Lin Zhang", initials: "MZ", role: "Backend Engineer", department: "Engineering", stage: "screening", appliedDate: "2026-03-03", source: "Open source", location: "Shanghai, CN" },
  { id: "c-007", name: "Isaac Romero", initials: "IR", role: "Sales Executive", department: "Sales", stage: "applied", appliedDate: "2026-03-07", source: "Job board", location: "Mexico City, MX" },
  { id: "c-008", name: "Anika Fischer", initials: "AF", role: "Content Marketer", department: "Marketing", stage: "applied", appliedDate: "2026-03-08", source: "Job board", location: "Munich, DE" },
  { id: "c-009", name: "Tyler Brooks", initials: "TB", role: "Full-Stack Engineer", department: "Engineering", stage: "applied", appliedDate: "2026-03-09", source: "Referral", location: "Austin, TX" },
];

// ─── Org Chart Nodes ──────────────────────────────────────────────────────────

export interface OrgNode {
  id: string;
  name: string;
  initials: string;
  role: string;
  department: Department;
  parentId: string | null;
  x: number;
  y: number;
}

export const orgNodes: OrgNode[] = [
  { id: "o-ceo", name: "Alex Rivera", initials: "AR", role: "CEO", department: "HR", parentId: null, x: 350, y: 20 },
  { id: "o-eng", name: "Sarah Mitchell", initials: "SM", role: "VP Engineering", department: "Engineering", parentId: "o-ceo", x: 80, y: 120 },
  { id: "o-des", name: "Priya Sharma", initials: "PS", role: "Head of Design", department: "Design", parentId: "o-ceo", x: 300, y: 120 },
  { id: "o-prd", name: "Aisha Patel", initials: "AP", role: "Head of Product", department: "Product", parentId: "o-ceo", x: 460, y: 120 },
  { id: "o-ops", name: "David Park", initials: "DP", role: "Sales Director", department: "Sales", parentId: "o-ceo", x: 620, y: 120 },
  { id: "o-e1", name: "Marcus Chen", initials: "MC", role: "Staff Engineer", department: "Engineering", parentId: "o-eng", x: 10, y: 220 },
  { id: "o-e2", name: "Liam Torres", initials: "LT", role: "Frontend Eng", department: "Engineering", parentId: "o-eng", x: 150, y: 220 },
  { id: "o-d1", name: "James Okonkwo", initials: "JO", role: "Sr Designer", department: "Design", parentId: "o-des", x: 300, y: 220 },
  { id: "o-s1", name: "Nina Kowalski", initials: "NK", role: "Marketing Lead", department: "Marketing", parentId: "o-ops", x: 620, y: 220 },
];

// ─── Payroll Runs ──────────────────────────────────────────────────────────��─

export interface PayrollRun {
  id: string;
  period: string;
  status: "completed" | "processing" | "upcoming";
  totalGross: number;
  totalNet: number;
  employeeCount: number;
  runDate: string;
}

export const payrollRuns: PayrollRun[] = [
  { id: "pr-001", period: "March 2026", status: "completed", totalGross: 482000, totalNet: 361500, employeeCount: 50, runDate: "2026-03-28" },
  { id: "pr-002", period: "February 2026", status: "completed", totalGross: 478000, totalNet: 358500, employeeCount: 48, runDate: "2026-02-28" },
  { id: "pr-003", period: "January 2026", status: "completed", totalGross: 470000, totalNet: 352500, employeeCount: 47, runDate: "2026-01-31" },
  { id: "pr-004", period: "April 2026", status: "upcoming", totalGross: 0, totalNet: 0, employeeCount: 50, runDate: "2026-04-30" },
];

// ─── Benefits Plans ──────────────────────────────────────────────────────────

export interface BenefitPlan {
  id: string;
  name: string;
  category: "health" | "dental" | "vision" | "retirement" | "life" | "wellness";
  provider: string;
  enrolled: number;
  monthlyCost: number;
  status: "active" | "pending-renewal";
}

export const benefitPlans: BenefitPlan[] = [
  { id: "bp-001", name: "Premium Health PPO", category: "health", provider: "Blue Cross", enrolled: 38, monthlyCost: 580, status: "active" },
  { id: "bp-002", name: "Standard Health HMO", category: "health", provider: "Aetna", enrolled: 11, monthlyCost: 420, status: "active" },
  { id: "bp-003", name: "Dental Plus", category: "dental", provider: "Delta Dental", enrolled: 44, monthlyCost: 45, status: "active" },
  { id: "bp-004", name: "Vision Care", category: "vision", provider: "VSP", enrolled: 36, monthlyCost: 18, status: "active" },
  { id: "bp-005", name: "401(k) Match", category: "retirement", provider: "Fidelity", enrolled: 42, monthlyCost: 0, status: "active" },
  { id: "bp-006", name: "Life Insurance", category: "life", provider: "MetLife", enrolled: 50, monthlyCost: 25, status: "pending-renewal" },
  { id: "bp-007", name: "Wellness Stipend", category: "wellness", provider: "Internal", enrolled: 33, monthlyCost: 100, status: "active" },
];

// ─── Onboarding Checklists ───────────────────────────────────────────────────

export interface OnboardingTask {
  id: string;
  title: string;
  completed: boolean;
  assignee: "new-hire" | "manager" | "hr" | "it";
  dueDay: number;
}

export interface OnboardingChecklist {
  id: string;
  employeeName: string;
  initials: string;
  role: string;
  department: Department;
  startDate: string;
  progress: number;
  tasks: OnboardingTask[];
}

export const onboardingChecklists: OnboardingChecklist[] = [
  {
    id: "ob-001",
    employeeName: "Elena Vasquez",
    initials: "EV",
    role: "Senior Frontend Engineer",
    department: "Engineering",
    startDate: "2026-04-14",
    progress: 35,
    tasks: [
      { id: "t-001", title: "Sign offer letter", completed: true, assignee: "new-hire", dueDay: -7 },
      { id: "t-002", title: "Background check", completed: true, assignee: "hr", dueDay: -5 },
      { id: "t-003", title: "Set up workstation", completed: false, assignee: "it", dueDay: -1 },
      { id: "t-004", title: "Create accounts (email, chat, code)", completed: false, assignee: "it", dueDay: -1 },
      { id: "t-005", title: "Assign onboarding buddy", completed: true, assignee: "manager", dueDay: -3 },
      { id: "t-006", title: "Schedule Day 1 welcome meeting", completed: false, assignee: "manager", dueDay: 0 },
      { id: "t-007", title: "Complete I-9 verification", completed: false, assignee: "hr", dueDay: 1 },
      { id: "t-008", title: "Review company handbook", completed: false, assignee: "new-hire", dueDay: 3 },
      { id: "t-009", title: "Enrol in benefits", completed: false, assignee: "new-hire", dueDay: 14 },
      { id: "t-010", title: "30-day check-in with manager", completed: false, assignee: "manager", dueDay: 30 },
    ],
  },
  {
    id: "ob-002",
    employeeName: "Yuki Tanaka",
    initials: "YT",
    role: "UX Researcher",
    department: "Design",
    startDate: "2026-04-21",
    progress: 15,
    tasks: [
      { id: "t-011", title: "Sign offer letter", completed: true, assignee: "new-hire", dueDay: -7 },
      { id: "t-012", title: "Background check", completed: false, assignee: "hr", dueDay: -5 },
      { id: "t-013", title: "Set up workstation", completed: false, assignee: "it", dueDay: -1 },
      { id: "t-014", title: "Schedule Day 1 orientation", completed: false, assignee: "manager", dueDay: 0 },
      { id: "t-015", title: "Review design system docs", completed: false, assignee: "new-hire", dueDay: 3 },
    ],
  },
];

// ─── Teams ───────────────────────────────────────────────────────────────────

export interface Team {
  id: string;
  name: string;
  department: Department;
  lead: string;
  memberCount: number;
  description: string;
}

export const teams: Team[] = [
  { id: "team-001", name: "Platform", department: "Engineering", lead: "Sarah Mitchell", memberCount: 6, description: "Core infrastructure, APIs, and developer tooling" },
  { id: "team-002", name: "Frontend", department: "Engineering", lead: "Marcus Chen", memberCount: 4, description: "Web application, design system, and UI components" },
  { id: "team-003", name: "Product Design", department: "Design", lead: "Priya Sharma", memberCount: 3, description: "UX research, visual design, and prototyping" },
  { id: "team-004", name: "Growth", department: "Marketing", lead: "Nina Kowalski", memberCount: 5, description: "Demand generation, content marketing, and SEO" },
  { id: "team-005", name: "Sales", department: "Sales", lead: "David Park", memberCount: 8, description: "Outbound sales, account management, and partnerships" },
  { id: "team-006", name: "People Ops", department: "HR", lead: "Fatima Al-Hassan", memberCount: 3, description: "Hiring, onboarding, culture, and employee experience" },
  { id: "team-007", name: "Finance & Ops", department: "Finance", lead: "Clara Dubois", memberCount: 4, description: "Accounting, payroll, budgeting, and compliance" },
  { id: "team-008", name: "Product", department: "Product", lead: "Aisha Patel", memberCount: 3, description: "Roadmap, user research, and feature prioritization" },
];

// ─── Blog Posts ───────────────────────────────────────────────────────────────

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  authorRole: string;
  date: string;
  readTime: number;
  tags: string[];
}

export const blogPosts: BlogPost[] = [
  {
    slug: "hr-trends-2026",
    title: "The 7 biggest HR trends shaping 2026",
    excerpt: "From AI-assisted performance reviews to skills-based hiring: what every people leader needs to know.",
    author: "Fatima Al-Hassan",
    authorRole: "HR Manager",
    date: "Mar 5, 2026",
    readTime: 6,
    tags: ["Trends", "HR Strategy"],
  },
  {
    slug: "onboarding-checklist",
    title: "The ultimate remote onboarding checklist",
    excerpt: "30 steps to make your new hires feel welcomed, set up, and productive in their first 90 days.",
    author: "Priya Sharma",
    authorRole: "Head of Design",
    date: "Feb 28, 2026",
    readTime: 8,
    tags: ["Onboarding", "Remote Work"],
  },
  {
    slug: "performance-review-pitfalls",
    title: "5 performance review mistakes managers still make",
    excerpt: "Recency bias, vague ratings, and avoiding difficult conversations, and how to fix the feedback loop.",
    author: "Sarah Mitchell",
    authorRole: "VP of Engineering",
    date: "Feb 14, 2026",
    readTime: 5,
    tags: ["Performance", "Management"],
  },
  {
    slug: "reducing-regrettable-attrition",
    title: "How to identify flight risk before it's too late",
    excerpt: "The leading indicators of attrition, and how data-driven people analytics changes the equation.",
    author: "Aisha Patel",
    authorRole: "Product Manager",
    date: "Jan 30, 2026",
    readTime: 7,
    tags: ["Retention", "Analytics"],
  },
  {
    slug: "pay-equity-audit",
    title: "Running a pay equity audit that actually matters",
    excerpt: "A practical step-by-step guide for compensation analysis, without the consultancy price tag.",
    author: "Clara Dubois",
    authorRole: "Finance Manager",
    date: "Jan 20, 2026",
    readTime: 9,
    tags: ["Compensation", "DE&I"],
  },
  {
    slug: "skills-based-hiring",
    title: "Skills-based hiring: a practical guide for 2026",
    excerpt: "Moving beyond CVs and degrees: how to structure job posts, assessments, and interviews around skills.",
    author: "Fatima Al-Hassan",
    authorRole: "HR Manager",
    date: "Jan 8, 2026",
    readTime: 6,
    tags: ["Recruiting", "Skills"],
  },
];
