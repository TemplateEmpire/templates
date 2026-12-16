/* DEMO_CONTENT
 * Mock course / instructor / student / assessment / credential
 * fixtures used to populate dashboard widgets. All names, emails,
 * grades, course titles, and progression data are fictional.
 * Replace with a real LMS API before production use — emails here
 * are placeholder fixtures, not live mailboxes.
 */
// ─── Types ────────────────────────────────────────────────────────────────────

export type Department =
  | "Engineering"
  | "Design"
  | "Product"
  | "Marketing"
  | "Sales"
  | "HR"
  | "Operations"
  | "Finance";

export type SkillLevel = "none" | "beginner" | "intermediate" | "advanced" | "expert";

export type CourseCategory =
  | "Technical"
  | "Leadership"
  | "Communication"
  | "Design"
  | "Data"
  | "Product";

export type ModuleType = "video" | "quiz" | "exercise" | "reading" | "project";

// ─── Courses ─────────────────────────────────────────────────────────────────

export interface Course {
  id: string;
  title: string;
  category: CourseCategory;
  level: "beginner" | "intermediate" | "advanced" | "expert";
  duration: number; // minutes
  modules: number;
  progress: number; // 0–100, current user's progress
  enrolled: number;
  rating: number; // 0–5
  color: string; // CSS custom property reference for thumbnail accent
  author: string;
  description: string;
}

export const courses: Course[] = [
  {
    id: "c-001",
    title: "Managing with AI: A Practical Playbook",
    category: "Leadership",
    level: "intermediate",
    duration: 210,
    modules: 8,
    progress: 65,
    enrolled: 1284,
    rating: 4.8,
    color: "var(--brand-indigo)",
    author: "Dr. Sarah Chen",
    description:
      "Learn how to leverage AI tools in your management practice, from 1-on-1 prep to performance insights.",
  },
  {
    id: "c-002",
    title: "Python for Data Analysis",
    category: "Technical",
    level: "beginner",
    duration: 480,
    modules: 18,
    progress: 30,
    enrolled: 3421,
    rating: 4.9,
    color: "var(--brand-blue)",
    author: "Marcus Wei",
    description:
      "A hands-on introduction to Python, pandas, and matplotlib for business analysts with no prior coding experience.",
  },
  {
    id: "c-003",
    title: "Communicating Strategy to Stakeholders",
    category: "Communication",
    level: "intermediate",
    duration: 145,
    modules: 6,
    progress: 100,
    enrolled: 892,
    rating: 4.7,
    color: "var(--brand-xp)",
    author: "Priya Nair",
    description:
      "How to distil complex strategy into clear narratives for boards, executives, and cross-functional teams.",
  },
  {
    id: "c-004",
    title: "Design Systems at Scale",
    category: "Design",
    level: "advanced",
    duration: 360,
    modules: 14,
    progress: 0,
    enrolled: 673,
    rating: 4.9,
    color: "var(--brand-indigo)",
    author: "Tomas Kral",
    description:
      "Build and govern a token-driven design system that scales across product teams and platforms.",
  },
  {
    id: "c-005",
    title: "Product Metrics That Matter",
    category: "Product",
    level: "intermediate",
    duration: 190,
    modules: 7,
    progress: 50,
    enrolled: 1109,
    rating: 4.6,
    color: "var(--brand-blue)",
    author: "Amara Diallo",
    description:
      "From DAU to NPS: how to choose, instrument, and present metrics that drive decision-making.",
  },
  {
    id: "c-006",
    title: "Foundations of Machine Learning",
    category: "Data",
    level: "beginner",
    duration: 540,
    modules: 20,
    progress: 0,
    enrolled: 2870,
    rating: 4.8,
    color: "var(--brand-indigo)",
    author: "Dr. Fatima El-Amin",
    description:
      "Build intuition for ML algorithms, from linear regression to neural networks, with zero math prerequisites.",
  },
];

// ─── Skills ───────────────────────────────────────────────────────────────────

export interface Skill {
  id: string;
  name: string;
  category: CourseCategory;
}

export const skills: Skill[] = [
  { id: "sk-01", name: "Python", category: "Technical" },
  { id: "sk-02", name: "SQL", category: "Data" },
  { id: "sk-03", name: "Data Analysis", category: "Data" },
  { id: "sk-04", name: "Machine Learning", category: "Data" },
  { id: "sk-05", name: "Leadership", category: "Leadership" },
  { id: "sk-06", name: "Stakeholder Mgmt", category: "Communication" },
  { id: "sk-07", name: "Design Systems", category: "Design" },
  { id: "sk-08", name: "Product Metrics", category: "Product" },
];

// ─── Team Members ─────────────────────────────────────────────────────────────

export interface SkillEntry {
  skillId: string;
  level: SkillLevel;
}

export interface TeamMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  department: Department;
  avatarColor: string;
  skills: SkillEntry[];
  xp: number;
  streak: number; // days
  completedCourses: number;
}

export const teamMembers: TeamMember[] = [
  {
    id: "tm-001",
    name: "Aisha Patel",
    initials: "AP",
    role: "Head of Product",
    department: "Product",
    avatarColor: "var(--brand-indigo)",
    xp: 4250,
    streak: 14,
    completedCourses: 9,
    skills: [
      { skillId: "sk-05", level: "expert" },
      { skillId: "sk-08", level: "advanced" },
      { skillId: "sk-06", level: "advanced" },
      { skillId: "sk-03", level: "intermediate" },
      { skillId: "sk-01", level: "beginner" },
      { skillId: "sk-02", level: "intermediate" },
      { skillId: "sk-07", level: "none" },
      { skillId: "sk-04", level: "none" },
    ],
  },
  {
    id: "tm-002",
    name: "Marcus Chen",
    initials: "MC",
    role: "Staff Engineer",
    department: "Engineering",
    avatarColor: "var(--viz-blue)",
    xp: 6100,
    streak: 30,
    completedCourses: 14,
    skills: [
      { skillId: "sk-01", level: "expert" },
      { skillId: "sk-02", level: "expert" },
      { skillId: "sk-04", level: "advanced" },
      { skillId: "sk-03", level: "advanced" },
      { skillId: "sk-05", level: "intermediate" },
      { skillId: "sk-06", level: "beginner" },
      { skillId: "sk-07", level: "none" },
      { skillId: "sk-08", level: "intermediate" },
    ],
  },
  {
    id: "tm-003",
    name: "Priya Sharma",
    initials: "PS",
    role: "Head of Design",
    department: "Design",
    avatarColor: "var(--viz-amber)",
    xp: 3800,
    streak: 7,
    completedCourses: 7,
    skills: [
      { skillId: "sk-07", level: "expert" },
      { skillId: "sk-06", level: "advanced" },
      { skillId: "sk-05", level: "intermediate" },
      { skillId: "sk-08", level: "intermediate" },
      { skillId: "sk-01", level: "none" },
      { skillId: "sk-02", level: "none" },
      { skillId: "sk-03", level: "beginner" },
      { skillId: "sk-04", level: "none" },
    ],
  },
  {
    id: "tm-004",
    name: "James Okonkwo",
    initials: "JO",
    role: "Senior Data Analyst",
    department: "Operations",
    avatarColor: "var(--brand-indigo)",
    xp: 5200,
    streak: 21,
    completedCourses: 11,
    skills: [
      { skillId: "sk-02", level: "expert" },
      { skillId: "sk-03", level: "expert" },
      { skillId: "sk-01", level: "advanced" },
      { skillId: "sk-04", level: "intermediate" },
      { skillId: "sk-06", level: "intermediate" },
      { skillId: "sk-05", level: "beginner" },
      { skillId: "sk-07", level: "none" },
      { skillId: "sk-08", level: "advanced" },
    ],
  },
  {
    id: "tm-005",
    name: "Nina Kowalski",
    initials: "NK",
    role: "Marketing Lead",
    department: "Marketing",
    avatarColor: "var(--viz-blue)",
    xp: 2900,
    streak: 5,
    completedCourses: 5,
    skills: [
      { skillId: "sk-06", level: "expert" },
      { skillId: "sk-05", level: "intermediate" },
      { skillId: "sk-08", level: "intermediate" },
      { skillId: "sk-03", level: "beginner" },
      { skillId: "sk-02", level: "beginner" },
      { skillId: "sk-01", level: "none" },
      { skillId: "sk-07", level: "beginner" },
      { skillId: "sk-04", level: "none" },
    ],
  },
  {
    id: "tm-006",
    name: "David Park",
    initials: "DP",
    role: "Sales Director",
    department: "Sales",
    avatarColor: "var(--viz-amber)",
    xp: 2100,
    streak: 0,
    completedCourses: 3,
    skills: [
      { skillId: "sk-06", level: "advanced" },
      { skillId: "sk-05", level: "advanced" },
      { skillId: "sk-08", level: "beginner" },
      { skillId: "sk-03", level: "none" },
      { skillId: "sk-02", level: "none" },
      { skillId: "sk-01", level: "none" },
      { skillId: "sk-07", level: "none" },
      { skillId: "sk-04", level: "none" },
    ],
  },
];

// ─── Course Modules ───────────────────────────────────────────────────────────

export interface CourseModule {
  id: string;
  title: string;
  type: ModuleType;
  duration: number; // minutes
  order: number;
  published: boolean;
}

export const courseModules: CourseModule[] = [
  { id: "m-01", title: "Introduction & Learning Objectives", type: "video", duration: 8, order: 1, published: true },
  { id: "m-02", title: "Core Concepts Overview", type: "reading", duration: 12, order: 2, published: true },
  { id: "m-03", title: "Practical Walkthrough: Part 1", type: "video", duration: 18, order: 3, published: true },
  { id: "m-04", title: "Knowledge Check", type: "quiz", duration: 10, order: 4, published: true },
  { id: "m-05", title: "Practical Walkthrough: Part 2", type: "video", duration: 22, order: 5, published: true },
  { id: "m-06", title: "Hands-On Exercise", type: "exercise", duration: 35, order: 6, published: false },
  { id: "m-07", title: "Advanced Patterns", type: "video", duration: 20, order: 7, published: false },
  { id: "m-08", title: "Capstone Project", type: "project", duration: 90, order: 8, published: false },
];

// ─── Credentials ─────────────────────────────────────────────────────────────

export interface Credential {
  id: string;
  title: string;
  issuer: string;
  issuedDate: string;
  expiresDate: string | null;
  employeeId: string;
  employeeName: string;
  initials: string;
  category: CourseCategory;
  verified: boolean;
}

export const credentials: Credential[] = [
  {
    id: "cred-001",
    title: "AI Leadership Practitioner",
    issuer: "Ascend",
    issuedDate: "Feb 28, 2026",
    expiresDate: "Feb 28, 2028",
    employeeId: "tm-001",
    employeeName: "Aisha Patel",
    initials: "AP",
    category: "Leadership",
    verified: true,
  },
  {
    id: "cred-002",
    title: "Python Data Professional",
    issuer: "Ascend",
    issuedDate: "Jan 15, 2026",
    expiresDate: null,
    employeeId: "tm-002",
    employeeName: "Marcus Chen",
    initials: "MC",
    category: "Technical",
    verified: true,
  },
  {
    id: "cred-003",
    title: "Communicating Strategy",
    issuer: "Ascend",
    issuedDate: "Mar 1, 2026",
    expiresDate: null,
    employeeId: "tm-001",
    employeeName: "Aisha Patel",
    initials: "AP",
    category: "Communication",
    verified: true,
  },
  {
    id: "cred-004",
    title: "Design Systems Specialist",
    issuer: "Ascend + Figma",
    issuedDate: "Dec 10, 2025",
    expiresDate: "Dec 10, 2027",
    employeeId: "tm-003",
    employeeName: "Priya Sharma",
    initials: "PS",
    category: "Design",
    verified: true,
  },
  {
    id: "cred-005",
    title: "Data Analysis Foundations",
    issuer: "Ascend",
    issuedDate: "Nov 22, 2025",
    expiresDate: null,
    employeeId: "tm-004",
    employeeName: "James Okonkwo",
    initials: "JO",
    category: "Data",
    verified: true,
  },
  {
    id: "cred-006",
    title: "Product Metrics Certified",
    issuer: "Ascend",
    issuedDate: "Mar 5, 2026",
    expiresDate: null,
    employeeId: "tm-002",
    employeeName: "Marcus Chen",
    initials: "MC",
    category: "Product",
    verified: false,
  },
];

// ─── Students (for roster / gradebook) ──────────────────────────────────────

export interface Student {
  id: string;
  name: string;
  initials: string;
  email: string;
  department: Department;
  enrolledCourses: number;
  completedCourses: number;
  avgGrade: number; // 0-100
  lastActive: string;
  status: "active" | "inactive" | "at-risk";
}

export const students: Student[] = [
  { id: "st-001", name: "Aisha Patel", initials: "AP", email: "aisha@acme.com", department: "Product", enrolledCourses: 4, completedCourses: 9, avgGrade: 92, lastActive: "2 hours ago", status: "active" },
  { id: "st-002", name: "Marcus Chen", initials: "MC", email: "marcus@acme.com", department: "Engineering", enrolledCourses: 3, completedCourses: 14, avgGrade: 96, lastActive: "30 min ago", status: "active" },
  { id: "st-003", name: "Priya Sharma", initials: "PS", email: "priya@acme.com", department: "Design", enrolledCourses: 2, completedCourses: 7, avgGrade: 88, lastActive: "1 day ago", status: "active" },
  { id: "st-004", name: "James Okonkwo", initials: "JO", email: "james@acme.com", department: "Operations", enrolledCourses: 5, completedCourses: 11, avgGrade: 91, lastActive: "4 hours ago", status: "active" },
  { id: "st-005", name: "Nina Kowalski", initials: "NK", email: "nina@acme.com", department: "Marketing", enrolledCourses: 2, completedCourses: 5, avgGrade: 84, lastActive: "3 days ago", status: "at-risk" },
  { id: "st-006", name: "David Park", initials: "DP", email: "david@acme.com", department: "Sales", enrolledCourses: 1, completedCourses: 3, avgGrade: 76, lastActive: "1 week ago", status: "inactive" },
  { id: "st-007", name: "Lena Andersen", initials: "LA", email: "lena@acme.com", department: "Engineering", enrolledCourses: 6, completedCourses: 8, avgGrade: 94, lastActive: "1 hour ago", status: "active" },
  { id: "st-008", name: "Raj Gupta", initials: "RG", email: "raj@acme.com", department: "Finance", enrolledCourses: 3, completedCourses: 6, avgGrade: 87, lastActive: "5 hours ago", status: "active" },
];

// ─── Assessments ────────────────────────────────────────────────────────────

export interface Assessment {
  id: string;
  title: string;
  courseId: string;
  courseName: string;
  type: "quiz" | "exam" | "project" | "peer-review";
  questions: number;
  avgScore: number;
  passRate: number;
  submissions: number;
  dueDate: string;
}

export const assessments: Assessment[] = [
  { id: "as-001", title: "AI Leadership Foundations Quiz", courseId: "c-001", courseName: "Managing with AI", type: "quiz", questions: 15, avgScore: 82, passRate: 91, submissions: 234, dueDate: "Apr 15, 2026" },
  { id: "as-002", title: "Python Data Analysis Midterm", courseId: "c-002", courseName: "Python for Data Analysis", type: "exam", questions: 30, avgScore: 74, passRate: 78, submissions: 412, dueDate: "Apr 20, 2026" },
  { id: "as-003", title: "Strategy Communication Project", courseId: "c-003", courseName: "Communicating Strategy", type: "project", questions: 1, avgScore: 88, passRate: 95, submissions: 156, dueDate: "Apr 25, 2026" },
  { id: "as-004", title: "Design Systems Peer Review", courseId: "c-004", courseName: "Design Systems at Scale", type: "peer-review", questions: 5, avgScore: 90, passRate: 97, submissions: 89, dueDate: "May 1, 2026" },
  { id: "as-005", title: "Product Metrics Final Exam", courseId: "c-005", courseName: "Product Metrics That Matter", type: "exam", questions: 25, avgScore: 79, passRate: 83, submissions: 198, dueDate: "May 5, 2026" },
  { id: "as-006", title: "ML Foundations Knowledge Check", courseId: "c-006", courseName: "Foundations of ML", type: "quiz", questions: 20, avgScore: 71, passRate: 72, submissions: 345, dueDate: "May 10, 2026" },
];

// ─── Forum Threads ──────────────────────────────────────────────────────────

export interface ForumThread {
  id: string;
  title: string;
  author: string;
  authorInitials: string;
  course: string;
  replies: number;
  views: number;
  lastActivity: string;
  pinned: boolean;
  solved: boolean;
}

export const forumThreads: ForumThread[] = [
  { id: "ft-001", title: "How do you handle AI bias in hiring recommendations?", author: "Aisha Patel", authorInitials: "AP", course: "Managing with AI", replies: 23, views: 412, lastActivity: "2 hours ago", pinned: true, solved: false },
  { id: "ft-002", title: "Pandas merge vs join: when to use which?", author: "Marcus Chen", authorInitials: "MC", course: "Python for Data Analysis", replies: 15, views: 289, lastActivity: "4 hours ago", pinned: false, solved: true },
  { id: "ft-003", title: "Tips for presenting to a hostile board", author: "Priya Sharma", authorInitials: "PS", course: "Communicating Strategy", replies: 31, views: 567, lastActivity: "1 day ago", pinned: false, solved: false },
  { id: "ft-004", title: "Token naming convention debate: kebab-case vs camelCase", author: "Lena Andersen", authorInitials: "LA", course: "Design Systems at Scale", replies: 42, views: 891, lastActivity: "3 hours ago", pinned: true, solved: false },
  { id: "ft-005", title: "NPS vs CSAT: which matters more for SaaS?", author: "James Okonkwo", authorInitials: "JO", course: "Product Metrics", replies: 18, views: 345, lastActivity: "6 hours ago", pinned: false, solved: true },
  { id: "ft-006", title: "Overfitting in random forests: practical debugging", author: "Raj Gupta", authorInitials: "RG", course: "Foundations of ML", replies: 27, views: 623, lastActivity: "12 hours ago", pinned: false, solved: true },
];

// ─── Video Library ──────────────────────────────────────────────────────────

export interface Video {
  id: string;
  title: string;
  course: string;
  duration: number; // seconds
  views: number;
  instructor: string;
  uploadDate: string;
  thumbnail: string; // CSS color for placeholder
}

export const videos: Video[] = [
  { id: "v-001", title: "Introduction to AI-Assisted Management", course: "Managing with AI", duration: 482, views: 1284, instructor: "Dr. Sarah Chen", uploadDate: "Feb 15, 2026", thumbnail: "var(--brand-indigo)" },
  { id: "v-002", title: "Your First Python Script", course: "Python for Data Analysis", duration: 1124, views: 3421, instructor: "Marcus Wei", uploadDate: "Jan 10, 2026", thumbnail: "var(--brand-blue)" },
  { id: "v-003", title: "The Art of the Executive Summary", course: "Communicating Strategy", duration: 678, views: 892, instructor: "Priya Nair", uploadDate: "Feb 5, 2026", thumbnail: "var(--brand-xp)" },
  { id: "v-004", title: "Building Token Hierarchies in Figma", course: "Design Systems at Scale", duration: 1342, views: 673, instructor: "Tomas Kral", uploadDate: "Mar 1, 2026", thumbnail: "var(--brand-indigo)" },
  { id: "v-005", title: "Choosing Your North Star Metric", course: "Product Metrics", duration: 890, views: 1109, instructor: "Amara Diallo", uploadDate: "Feb 20, 2026", thumbnail: "var(--brand-blue)" },
  { id: "v-006", title: "Neural Networks from Scratch", course: "Foundations of ML", duration: 1567, views: 2870, instructor: "Dr. Fatima El-Amin", uploadDate: "Jan 25, 2026", thumbnail: "var(--brand-indigo)" },
  { id: "v-007", title: "Gradient Descent Visualised", course: "Foundations of ML", duration: 945, views: 2134, instructor: "Dr. Fatima El-Amin", uploadDate: "Feb 1, 2026", thumbnail: "var(--brand-blue)" },
  { id: "v-008", title: "Leadership Through Change", course: "Managing with AI", duration: 756, views: 978, instructor: "Dr. Sarah Chen", uploadDate: "Mar 5, 2026", thumbnail: "var(--brand-xp)" },
];

// ─── Blog Posts ───────────────────────────────────────────────────────────────

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  readTime: number;
  tags: string[];
}

export const blogPosts: BlogPost[] = [
  {
    slug: "skills-based-hiring-2026",
    title: "The rise of skills-based hiring: what L&D teams need to know",
    excerpt:
      "Job adverts now ask for what people can do. Here is how L&D teams can help define, test, and record those skills.",
    author: "Dr. Sarah Chen",
    date: "Mar 8, 2026",
    readTime: 2,
    tags: ["Skills", "L&D Strategy"],
  },
  {
    slug: "ai-coaching-at-scale",
    title: "How AI coaching is closing individual skill gaps at scale",
    excerpt:
      "Where AI coaching helps, where a human coach still matters, and how to run a fair eight-week pilot.",
    author: "Marcus Wei",
    date: "Mar 1, 2026",
    readTime: 2,
    tags: ["AI", "Personalisation"],
  },
  {
    slug: "measuring-learning-roi",
    title: "Measuring learning ROI: beyond completion rates",
    excerpt:
      "A completion rate only says that people reached the end. Three steps that connect training to a business result.",
    author: "Amara Diallo",
    date: "Feb 22, 2026",
    readTime: 2,
    tags: ["Analytics", "ROI"],
  },
  {
    slug: "microlearning-enterprise",
    title: "Why microlearning wins in enterprise environments",
    excerpt:
      "Short lessons fit the working day, if each one teaches a single task. How to plan them, and when a longer course is better.",
    author: "Priya Nair",
    date: "Feb 14, 2026",
    readTime: 2,
    tags: ["Microlearning", "Engagement"],
  },
  {
    slug: "scorm-is-dying",
    title: "SCORM is dying. Here's what replaces it",
    excerpt:
      "What xAPI, cmi5, and a learning record store do, and how to move without converting your whole library at once.",
    author: "Dr. Fatima El-Amin",
    date: "Feb 5, 2026",
    readTime: 2,
    tags: ["Standards", "Tech"],
  },
  {
    slug: "great-skill-migration",
    title: "Navigating the great skill migration of 2026",
    excerpt:
      "Roles are changing faster than job titles. A simple way to sort skills, find short bridges, and share the plan early.",
    author: "Tomas Kral",
    date: "Jan 27, 2026",
    readTime: 2,
    tags: ["Future of Work", "Strategy"],
  },
];
