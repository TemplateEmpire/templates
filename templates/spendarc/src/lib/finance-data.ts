import { SITE_CONFIG } from "@/config/site";
/**
 * SpendArc — Finance Mock Data
 * All data is fictional. Replace with your API calls.
 * TODO: Replace with your API call — e.g. fetch('/api/transactions')
 */

// ── Types ─────────────────────────────────────────────────────────────────────

export type TransactionStatus = "completed" | "pending" | "failed" | "processing";
export type TransactionType = "credit" | "debit";

export interface Transaction {
  id: string;
  date: string;
  merchant: string;
  category: string;
  card: string;
  amount: number;
  type: TransactionType;
  balance: number;
  status: TransactionStatus;
  receipt?: string;
  note?: string;
}

export interface VirtualCard {
  id: string;
  name: string;
  lastFour: string;
  expiry: string;
  limit: number;
  spent: number;
  frozen: boolean;
  color: "blue" | "indigo" | "violet";
}

export interface Expense {
  id: string;
  employee: string;
  avatar: string;
  amount: number;
  currency: string;
  category: string;
  merchant: string;
  date: string;
  status: "pending" | "approved" | "rejected";
  receipt?: string;
}

export interface Invoice {
  id: string;
  number: string;
  vendor: string;
  amount: number;
  due: string;
  issued: string;
  status: "paid" | "pending" | "overdue";
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  author: string;
  authorRole: string;
}

// ── Virtual Cards ─────────────────────────────────────────────────────────────

export const VIRTUAL_CARDS: VirtualCard[] = [
  {
    id: "card-001",
    name: "Marketing Team",
    lastFour: "4242",
    expiry: "08/27",
    limit: 5000,
    spent: 2341.80,
    frozen: false,
    color: "blue",
  },
  {
    id: "card-002",
    name: "Engineering Ops",
    lastFour: "8891",
    expiry: "11/27",
    limit: 10000,
    spent: 8120.45,
    frozen: false,
    color: "indigo",
  },
  {
    id: "card-003",
    name: "Travel Budget",
    lastFour: "3377",
    expiry: "03/28",
    limit: 3000,
    spent: 1200.00,
    frozen: true,
    color: "violet",
  },
];

// ── Transactions ──────────────────────────────────────────────────────────────

export const TRANSACTIONS: Transaction[] = [
  { id: "txn-001", date: "2026-03-05", merchant: "Cloud Infrastructure Provider", category: "Infrastructure", card: "Engineering Ops ••8891", amount: 2840.00, type: "debit", balance: 124832.40, status: "completed" },
  { id: "txn-002", date: "2026-03-05", merchant: "Design Tool Pro", category: "SaaS Tools", card: "Marketing Team ••4242", amount: 75.00, type: "debit", balance: 127672.40, status: "completed" },
  { id: "txn-003", date: "2026-03-04", merchant: "Client Invoice #INV-0241", category: "Revenue", card: "Direct Deposit", amount: 18500.00, type: "credit", balance: 127747.40, status: "completed" },
  { id: "txn-004", date: "2026-03-04", merchant: "Airline A", category: "Travel", card: "Travel Budget ••3377", amount: 642.50, type: "debit", balance: 109247.40, status: "completed" },
  { id: "txn-005", date: "2026-03-03", merchant: "Docs Platform", category: "SaaS Tools", card: "Engineering Ops ••8891", amount: 16.00, type: "debit", balance: 109889.90, status: "completed" },
  { id: "txn-006", date: "2026-03-03", merchant: "Cloud Productivity Suite", category: "SaaS Tools", card: "Engineering Ops ••8891", amount: 144.00, type: "debit", balance: 109905.90, status: "completed" },
  { id: "txn-007", date: "2026-03-02", merchant: "Payment Processor A (payout)", category: "Revenue", card: "Direct Deposit", amount: 32000.00, type: "credit", balance: 110049.90, status: "completed" },
  { id: "txn-008", date: "2026-03-02", merchant: "Coworking Space Membership", category: "Office", card: "Marketing Team ••4242", amount: 850.00, type: "debit", balance: 78049.90, status: "completed" },
  { id: "txn-009", date: "2026-03-01", merchant: "Dev Platform Enterprise", category: "SaaS Tools", card: "Engineering Ops ••8891", amount: 672.00, type: "debit", balance: 78899.90, status: "completed" },
  { id: "txn-010", date: "2026-03-01", merchant: "CRM Platform", category: "Marketing", card: "Marketing Team ••4242", amount: 450.00, type: "debit", balance: 79571.90, status: "completed" },
  { id: "txn-011", date: "2026-02-28", merchant: "Hotel Chain A", category: "Travel", card: "Travel Budget ••3377", amount: 386.00, type: "debit", balance: 80021.90, status: "completed" },
  { id: "txn-012", date: "2026-02-28", merchant: "Payroll: March", category: "Payroll", card: "Bank Transfer", amount: 124000.00, type: "debit", balance: 80407.90, status: "processing" },
  { id: "txn-013", date: "2026-02-27", merchant: "Support Chat Platform", category: "SaaS Tools", card: "Marketing Team ••4242", amount: 299.00, type: "debit", balance: 204407.90, status: "completed" },
  { id: "txn-014", date: "2026-02-27", merchant: "Client Invoice #INV-0240", category: "Revenue", card: "Direct Deposit", amount: 9800.00, type: "credit", balance: 204706.90, status: "completed" },
  { id: "txn-015", date: "2026-02-26", merchant: "Observability Platform", category: "Infrastructure", card: "Engineering Ops ••8891", amount: 1240.00, type: "debit", balance: 194906.90, status: "completed" },
  { id: "txn-016", date: "2026-02-26", merchant: "Communication Platform Business+", category: "SaaS Tools", card: "Engineering Ops ••8891", amount: 87.50, type: "debit", balance: 196146.90, status: "completed" },
  { id: "txn-017", date: "2026-02-25", merchant: "Airline B", category: "Travel", card: "Travel Budget ••3377", amount: 892.00, type: "debit", balance: 196234.40, status: "completed" },
  { id: "txn-018", date: "2026-02-25", merchant: "Hosting Platform Pro", category: "Infrastructure", card: "Engineering Ops ••8891", amount: 20.00, type: "debit", balance: 197126.40, status: "completed" },
  { id: "txn-019", date: "2026-02-24", merchant: "Office Depot", category: "Office", card: "Marketing Team ••4242", amount: 143.80, type: "debit", balance: 197146.40, status: "completed" },
  { id: "txn-020", date: "2026-02-24", merchant: "Video Conferencing Business", category: "SaaS Tools", card: "Engineering Ops ••8891", amount: 200.00, type: "debit", balance: 197290.20, status: "completed" },
  { id: "txn-021", date: "2026-02-23", merchant: "Password Manager Teams", category: "SaaS Tools", card: "Engineering Ops ••8891", amount: 95.00, type: "debit", balance: 197490.20, status: "completed" },
  { id: "txn-022", date: "2026-02-23", merchant: "Client Invoice #INV-0239", category: "Revenue", card: "Direct Deposit", amount: 22000.00, type: "credit", balance: 197585.20, status: "completed" },
  { id: "txn-023", date: "2026-02-22", merchant: "Hotel Chain B", category: "Travel", card: "Travel Budget ••3377", amount: 524.00, type: "debit", balance: 175585.20, status: "completed" },
  { id: "txn-024", date: "2026-02-22", merchant: "Project Tracker", category: "SaaS Tools", card: "Engineering Ops ••8891", amount: 80.00, type: "debit", balance: 176109.20, status: "completed" },
  { id: "txn-025", date: "2026-02-21", merchant: "Screen Recording Business", category: "SaaS Tools", card: "Marketing Team ••4242", amount: 100.00, type: "debit", balance: 176189.20, status: "completed" },
];

// ── Expenses ──────────────────────────────────────────────────────────────────

export const EXPENSES: Expense[] = [
  { id: "exp-001", employee: "Sarah Chen", avatar: "SC", amount: 284.50, currency: "USD", category: "Travel", merchant: "Airline B", date: "2026-03-05", status: "pending" },
  { id: "exp-002", employee: "Marcus Williams", avatar: "MW", amount: 1240.00, currency: "USD", category: "Software", merchant: "Design Software Suite", date: "2026-03-05", status: "pending" },
  { id: "exp-003", employee: "Priya Kapoor", avatar: "PK", amount: 86.40, currency: "EUR", category: "Meals", merchant: "Client dinner: Frankfurt", date: "2026-03-04", status: "pending" },
  { id: "exp-004", employee: "James O'Brien", avatar: "JO", amount: 450.00, currency: "USD", category: "Conference", merchant: "FinTech Summit 2026", date: "2026-03-04", status: "approved" },
  { id: "exp-005", employee: "Yuki Tanaka", avatar: "YT", amount: 1890.00, currency: "USD", category: "Travel", merchant: "Business class upgrade", date: "2026-03-03", status: "rejected" },
  { id: "exp-006", employee: "Amir Hassan", avatar: "AH", amount: 320.00, currency: "USD", category: "Equipment", merchant: "Office Equipment peripherals", date: "2026-03-02", status: "approved" },
  { id: "exp-007", employee: "Emma Richardson", avatar: "ER", amount: 65.00, currency: "GBP", category: "Meals", merchant: "Team lunch: London", date: "2026-03-01", status: "approved" },
  { id: "exp-008", employee: "Carlos Mendez", avatar: "CM", amount: 156.80, currency: "USD", category: "Office", merchant: "Standing desk accessories", date: "2026-02-28", status: "rejected" },
];

// ── Invoices ──────────────────────────────────────────────────────────────────

export const INVOICES: Invoice[] = [
  { id: "inv-001", number: "INV-0244", vendor: "CRM Platform", amount: 4800.00, due: "2026-03-15", issued: "2026-02-15", status: "pending" },
  { id: "inv-002", number: "INV-0243", vendor: "CRM Platform", amount: 450.00, due: "2026-03-10", issued: "2026-02-10", status: "pending" },
  { id: "inv-003", number: "INV-0242", vendor: "Monitoring Service", amount: 1240.00, due: "2026-02-26", issued: "2026-01-27", status: "overdue" },
  { id: "inv-004", number: "INV-0241", vendor: "Cloud Infrastructure Provider (Feb)", amount: 2840.00, due: "2026-02-28", issued: "2026-02-01", status: "paid" },
  { id: "inv-005", number: "INV-0240", vendor: "Support Tool", amount: 299.00, due: "2026-02-15", issued: "2026-01-15", status: "paid" },
  { id: "inv-006", number: "INV-0239", vendor: "Hosting Provider (Q1)", amount: 240.00, due: "2026-01-31", issued: "2026-01-01", status: "paid" },
  { id: "inv-007", number: "INV-0238", vendor: "Dev Platform", amount: 672.00, due: "2026-01-28", issued: "2025-12-29", status: "paid" },
];

// ── Blog Posts ────────────────────────────────────────────────────────────────

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "corporate-expense-management-guide",
    title: "The CFO's Guide to Modern Expense Management",
    excerpt: "Manual expense reports are costing your finance team 8 hours per week. Here's how modern spend management platforms change the equation.",
    category: "Finance Ops",
    date: "2026-03-04",
    readTime: "7 min",
    author: "Rachel Torres",
    authorRole: `Head of Finance, ${SITE_CONFIG.name}`,
  },
  {
    slug: "virtual-cards-for-business",
    title: "Why Finance Teams Are Switching to Virtual Cards",
    excerpt: "Virtual cards give you granular control over every business expense, and eliminate the month-end reconciliation nightmare.",
    category: "Payments",
    date: "2026-02-25",
    readTime: "5 min",
    author: "James Park",
    authorRole: "Product Lead",
  },
  {
    slug: "b2b-spend-analytics",
    title: "How Real-Time Spend Analytics Transform Finance Operations",
    excerpt: "When your finance team can see every dollar in motion, they can act before the quarter ends, not after.",
    category: "Analytics",
    date: "2026-02-18",
    readTime: "6 min",
    author: "Rachel Torres",
    authorRole: `Head of Finance, ${SITE_CONFIG.name}`,
  },
  {
    slug: "kyb-compliance-explained",
    title: "KYB Compliance: What Every Fintech Founder Needs to Know",
    excerpt: "Know Your Business compliance isn't optional. Here's how to navigate the verification requirements without losing customers.",
    category: "Compliance",
    date: "2026-02-11",
    readTime: "8 min",
    author: "Nadia Okonkwo",
    authorRole: "Legal & Compliance",
  },
  {
    slug: "multi-currency-ledger-setup",
    title: "Managing a Multi-Currency Ledger Without the Headache",
    excerpt: "FX volatility shouldn't derail your books. A practical guide to multi-currency accounting for scaling businesses.",
    category: "Finance Ops",
    date: "2026-02-04",
    readTime: "6 min",
    author: "James Park",
    authorRole: "Product Lead",
  },
  {
    slug: "expense-policy-automation",
    title: "Automating Expense Policy Enforcement",
    excerpt: "Policy violations cost companies 5% of revenue annually. Here's how automated guardrails eliminate the problem before it starts.",
    category: "Automation",
    date: "2026-01-28",
    readTime: "5 min",
    author: "Nadia Okonkwo",
    authorRole: "Legal & Compliance",
  },
  {
    slug: "fintech-security-soc2",
    title: "SOC 2 Type II: What It Means for Your Finance Stack",
    excerpt: "Not all SOC 2 certifications are created equal. Here's what to look for when evaluating your financial software providers.",
    category: "Security",
    date: "2026-01-21",
    readTime: "7 min",
    author: "Marcus Webb",
    authorRole: "Head of Security",
  },
];

export const BLOG_SLUGS = BLOG_POSTS.map((p) => ({ slug: p.slug }));
