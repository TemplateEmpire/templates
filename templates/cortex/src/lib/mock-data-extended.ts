/* DEMO_CONTENT
 * Extended mock data for the dashboard upgrade pages — fictional team
 * members (Maya / James), agents, knowledge bases, API keys, billing
 * records, analytics, and run logs. All names, emails, IDs, and metric
 * values are placeholder fixtures so the dashboard has populated state
 * in the demo build. Replace with a real backend before production use.
 */

// ─── Model Configuration ─────────────────────────────────────────────────────

export interface ModelConfig {
  id: string;
  provider: string;
  name: string;
  contextWindow: string;
  costPer1kInput: string;
  costPer1kOutput: string;
  avgLatency: string;
  status: "active" | "deprecated" | "beta";
  usagePercent: number;
}

export const models: ModelConfig[] = [
  { id: "m1", provider: "Cortex", name: "Cortex Pro",     contextWindow: "200K", costPer1kInput: "$0.005",   costPer1kOutput: "$0.015",   avgLatency: "620ms", status: "active",     usagePercent: 42 },
  { id: "m2", provider: "Cortex", name: "Cortex Reason",  contextWindow: "200K", costPer1kInput: "$0.003",   costPer1kOutput: "$0.015",   avgLatency: "580ms", status: "active",     usagePercent: 31 },
  { id: "m3", provider: "Cortex", name: "Cortex Fast",    contextWindow: "128K", costPer1kInput: "$0.00015", costPer1kOutput: "$0.0006",  avgLatency: "340ms", status: "active",     usagePercent: 18 },
  { id: "m4", provider: "Cortex", name: "Cortex Reason+", contextWindow: "128K", costPer1kInput: "$0.0011",  costPer1kOutput: "$0.0044",  avgLatency: "1.2s",  status: "beta",       usagePercent: 6  },
  { id: "m5", provider: "Cortex", name: "Cortex Flash",   contextWindow: "1M",   costPer1kInput: "$0.0001",  costPer1kOutput: "$0.0004",  avgLatency: "280ms", status: "active",     usagePercent: 3  },
  { id: "m6", provider: "Cortex", name: "Cortex Lite",    contextWindow: "200K", costPer1kInput: "$0.00025", costPer1kOutput: "$0.00125", avgLatency: "220ms", status: "deprecated", usagePercent: 0  },
];

// ─── Knowledge Base / RAG ─────────────────────────────────────────────────────

export interface KnowledgeBase {
  id: string;
  name: string;
  documents: number;
  totalChunks: number;
  vectorDimension: number;
  embeddingModel: string;
  lastSynced: string;
  sizeGb: string;
  status: "synced" | "syncing" | "error";
}

export const knowledgeBases: KnowledgeBase[] = [
  { id: "kb1", name: "Product Documentation", documents: 342, totalChunks: 8_920, vectorDimension: 1536, embeddingModel: "text-embedding-3-small", lastSynced: "2h ago", sizeGb: "1.2", status: "synced" },
  { id: "kb2", name: "Customer Support Tickets", documents: 14_200, totalChunks: 62_400, vectorDimension: 1536, embeddingModel: "text-embedding-3-small", lastSynced: "12m ago", sizeGb: "4.8", status: "synced" },
  { id: "kb3", name: "Engineering Wiki", documents: 1_870, totalChunks: 22_100, vectorDimension: 1536, embeddingModel: "text-embedding-3-small", lastSynced: "syncing...", sizeGb: "2.1", status: "syncing" },
  { id: "kb4", name: "Legal / Compliance", documents: 89, totalChunks: 2_340, vectorDimension: 1536, embeddingModel: "text-embedding-3-small", lastSynced: "Failed", sizeGb: "0.4", status: "error" },
];

// ─── API Keys ─────────────────────────────────────────────────────────────────

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  createdAt: string;
  lastUsed: string;
  permissions: string[];
  requestsToday: number;
  rateLimit: number;
  status: "active" | "revoked";
}

export const apiKeys: ApiKey[] = [
  { id: "ak1", name: "Production Backend", prefix: "ctx_live_7kQ2", createdAt: "2026-01-15", lastUsed: "2s ago", permissions: ["agents:write", "traces:read", "approvals:manage"], requestsToday: 48_200, rateLimit: 100_000, status: "active" },
  { id: "ak2", name: "CI/CD Pipeline", prefix: "ctx_live_mR9x", createdAt: "2026-02-03", lastUsed: "14m ago", permissions: ["agents:read", "traces:read"], requestsToday: 1_240, rateLimit: 10_000, status: "active" },
  { id: "ak3", name: "Staging Environment", prefix: "ctx_test_pL4n", createdAt: "2026-03-01", lastUsed: "3d ago", permissions: ["agents:write", "traces:read", "approvals:manage"], requestsToday: 0, rateLimit: 50_000, status: "active" },
  { id: "ak4", name: "Legacy Integration", prefix: "ctx_live_aB2w", createdAt: "2025-11-20", lastUsed: "42d ago", permissions: ["agents:read"], requestsToday: 0, rateLimit: 5_000, status: "revoked" },
];

// ─── Team Members ─────────────────────────────────────────────────────────────

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "owner" | "admin" | "developer" | "viewer";
  lastActive: string;
  agentsManaged: number;
  joinedAt: string;
}

export const teamMembers: TeamMember[] = [
  { id: "tm1", name: "Maya Patel", email: "maya@cortex.example", role: "owner", lastActive: "Online", agentsManaged: 12, joinedAt: "2025-06-01" },
  { id: "tm2", name: "James Okonkwo", email: "james@cortex.example", role: "admin", lastActive: "5m ago", agentsManaged: 8, joinedAt: "2025-07-15" },
  { id: "tm3", name: "Sofia Chen", email: "sofia@cortex.example", role: "developer", lastActive: "1h ago", agentsManaged: 4, joinedAt: "2025-09-01" },
  { id: "tm4", name: "Ryo Tanaka", email: "ryo@cortex.example", role: "developer", lastActive: "3h ago", agentsManaged: 6, joinedAt: "2025-10-12" },
  { id: "tm5", name: "Aisha Khan", email: "aisha@cortex.example", role: "developer", lastActive: "2d ago", agentsManaged: 3, joinedAt: "2026-01-08" },
  { id: "tm6", name: "David Muller", email: "david@cortex.example", role: "viewer", lastActive: "1w ago", agentsManaged: 0, joinedAt: "2026-02-20" },
];

// ─── Billing / Usage ──────────────────────────────────────────────────────────

export interface BillingInvoice {
  id: string;
  period: string;
  amount: string;
  status: "paid" | "pending" | "overdue";
  paidAt?: string;
}

export const billingPlan = {
  name: "Pro",
  price: "$49",
  period: "month",
  renewal: "2026-05-10",
  agentSlots: 15,
  agentUsed: 6,
  apiCallsLimit: 250_000,
  apiCallsUsed: 142_800,
  traceRetention: "30 days",
  tokenBudget: "$500",
  tokenSpent: "$218.40",
} as const;

export const billingInvoices: BillingInvoice[] = [
  { id: "inv-006", period: "March 2026", amount: "$49.00", status: "paid", paidAt: "2026-03-01" },
  { id: "inv-005", period: "February 2026", amount: "$49.00", status: "paid", paidAt: "2026-02-01" },
  { id: "inv-004", period: "January 2026", amount: "$49.00", status: "paid", paidAt: "2026-01-01" },
  { id: "inv-003", period: "December 2025", amount: "$49.00", status: "paid", paidAt: "2025-12-01" },
];

// ─── Analytics ────────────────────────────────────────────────────────────────

export interface DailyMetric {
  date: string;
  runs: number;
  tokens: number;
  cost: number;
  errors: number;
  latencyP50: number;
  latencyP99: number;
}

export const dailyMetrics: DailyMetric[] = [
  { date: "Apr 01", runs: 1_240, tokens: 2_840_000, cost: 42.10, errors: 12, latencyP50: 580, latencyP99: 2_100 },
  { date: "Apr 02", runs: 1_380, tokens: 3_120_000, cost: 46.80, errors: 8, latencyP50: 560, latencyP99: 1_980 },
  { date: "Apr 03", runs: 980, tokens: 2_100_000, cost: 31.50, errors: 22, latencyP50: 620, latencyP99: 3_200 },
  { date: "Apr 04", runs: 1_560, tokens: 3_640_000, cost: 54.60, errors: 5, latencyP50: 540, latencyP99: 1_860 },
  { date: "Apr 05", runs: 1_420, tokens: 3_280_000, cost: 49.20, errors: 9, latencyP50: 570, latencyP99: 2_040 },
  { date: "Apr 06", runs: 890, tokens: 1_980_000, cost: 29.70, errors: 3, latencyP50: 510, latencyP99: 1_720 },
  { date: "Apr 07", runs: 1_100, tokens: 2_480_000, cost: 37.20, errors: 7, latencyP50: 550, latencyP99: 1_900 },
  { date: "Apr 08", runs: 1_640, tokens: 3_820_000, cost: 57.30, errors: 11, latencyP50: 590, latencyP99: 2_240 },
  { date: "Apr 09", runs: 1_720, tokens: 4_100_000, cost: 61.50, errors: 6, latencyP50: 555, latencyP99: 1_960 },
  { date: "Apr 10", runs: 1_480, tokens: 3_400_000, cost: 51.00, errors: 4, latencyP50: 530, latencyP99: 1_840 },
];

export const modelUsageBreakdown = [
  { model: "Cortex Pro",     tokens: 12_400_000, cost: 186.00, runs: 4_200, color: "var(--brand-violet)" },
  { model: "Cortex Reason",  tokens: 8_900_000,  cost: 133.50, runs: 3_100, color: "var(--brand-amber)" },
  { model: "Cortex Fast",    tokens: 6_200_000,  cost: 9.30,   runs: 5_800, color: "var(--status-running)" },
  { model: "Cortex Reason+", tokens: 1_800_000,  cost: 7.92,   runs: 420,   color: "var(--status-paused)" },
  { model: "Cortex Flash",   tokens: 980_000,    cost: 0.39,   runs: 890,   color: "var(--status-warning)" },
];

// ─── Run Logs ─────────────────────────────────────────────────────────────────

export type RunStatus = "success" | "failure" | "timeout" | "cancelled";
export type LogLevel = "info" | "warn" | "error" | "debug";

export interface RunLog {
  id: string;
  agentName: string;
  runId: string;
  status: RunStatus;
  startedAt: string;
  duration: string;
  tokensUsed: number;
  cost: string;
  model: string;
  trigger: string;
}

export const runLogs: RunLog[] = [
  { id: "rl1", agentName: "Research Coordinator", runId: "run_8kQ2mX", status: "success", startedAt: "14:23:01", duration: "4.9s", tokensUsed: 12_400, cost: "$0.19", model: "Cortex Pro", trigger: "API call" },
  { id: "rl2", agentName: "Customer Support Bot", runId: "run_pL4nRv", status: "success", startedAt: "14:22:48", duration: "2.1s", tokensUsed: 3_200, cost: "$0.002", model: "Cortex Fast", trigger: "Webhook" },
  { id: "rl3", agentName: "Security Auditor", runId: "run_mR9xTw", status: "success", startedAt: "14:22:15", duration: "8.4s", tokensUsed: 18_600, cost: "$0.28", model: "Cortex Reason+", trigger: "Schedule" },
  { id: "rl4", agentName: "Data Pipeline Monitor", runId: "run_aB2wKz", status: "failure", startedAt: "14:21:40", duration: "12.0s", tokensUsed: 4_800, cost: "$0.07", model: "Cortex Pro", trigger: "Schedule" },
  { id: "rl5", agentName: "Code Review Agent", runId: "run_nC5vHj", status: "success", startedAt: "14:19:02", duration: "6.2s", tokensUsed: 22_100, cost: "$0.33", model: "Cortex Reason", trigger: "GitHub PR" },
  { id: "rl6", agentName: "Marketing Copywriter", runId: "run_qD7bYm", status: "timeout", startedAt: "14:16:30", duration: "30.0s", tokensUsed: 8_400, cost: "$0.013", model: "Cortex Fast", trigger: "Manual" },
  { id: "rl7", agentName: "Research Coordinator", runId: "run_eF3gLp", status: "success", startedAt: "14:14:22", duration: "5.6s", tokensUsed: 14_200, cost: "$0.21", model: "Cortex Pro", trigger: "API call" },
  { id: "rl8", agentName: "Customer Support Bot", runId: "run_hG6jNs", status: "success", startedAt: "14:12:55", duration: "1.8s", tokensUsed: 2_800, cost: "$0.002", model: "Cortex Fast", trigger: "Webhook" },
  { id: "rl9", agentName: "Security Auditor", runId: "run_kH9mPv", status: "cancelled", startedAt: "14:10:40", duration: "1.2s", tokensUsed: 600, cost: "$0.003", model: "Cortex Reason+", trigger: "Manual" },
  { id: "rl10", agentName: "Data Pipeline Monitor", runId: "run_lJ2nQw", status: "success", startedAt: "14:08:20", duration: "3.4s", tokensUsed: 6_200, cost: "$0.09", model: "Cortex Pro", trigger: "Schedule" },
];

// ─── Use Cases ────────────────────────────────────────────────────────────────

export interface UseCase {
  id: string;
  title: string;
  category: string;
  description: string;
  agents: number;
  gate: string;
  output: string;
}

export const useCases: UseCase[] = [
  { id: "uc1", title: "Customer Support Automation", category: "Support", description: "Deploy AI agents that resolve L1 tickets, draft responses, and escalate complex issues to human operators with full context.", agents: 4, gate: "Refunds", output: "Ticket replies" },
  { id: "uc2", title: "Code Review & Security Scanning", category: "Engineering", description: "Automated PR reviews that check for bugs, security vulnerabilities, style violations, and suggest improvements with reasoning traces.", agents: 2, gate: "Merges", output: "Review notes" },
  { id: "uc3", title: "Data Pipeline Monitoring", category: "Data", description: "Agents that watch pipeline health, detect anomalies, auto-retry failed jobs, and generate incident reports for on-call engineers.", agents: 3, gate: "Job restarts", output: "Incident reports" },
  { id: "uc4", title: "Research & Competitive Intelligence", category: "Strategy", description: "Multi-agent research workflows that search, synthesise, and produce structured reports from web data and internal knowledge bases.", agents: 5, gate: "External sends", output: "Weekly reports" },
  { id: "uc5", title: "Content Generation & Publishing", category: "Marketing", description: "Orchestrate agents for drafting, editing, SEO optimisation, and CMS publishing with human approval gates at each stage.", agents: 3, gate: "Publishing", output: "Drafts" },
  { id: "uc6", title: "Financial Document Processing", category: "Finance", description: "Extract, validate, and reconcile data from invoices, contracts, and financial statements with audit-ready trace logs.", agents: 4, gate: "Payments", output: "Matched records" },
];

// ─── Integrations (expanded) ──────────────────────────────────────────────────

export interface IntegrationDetail {
  id: string;
  name: string;
  category: string;
  description: string;
  status: "available" | "coming-soon" | "beta";
  docsUrl: string;
}

// DEMO_CONTENT — the integration rows below are placeholder fixtures so the
// /integrations page renders a populated grid in the demo build. The kit does
// not ship working OAuth flows, SDK adapters, or webhook plumbing for any of
// these vendors. Before publishing this site you MUST either (a) implement
// the integration and remove the [CUSTOMISE:] markers, or (b) replace these
// rows with the integrations your product actually supports.
export const integrationsDetailed: IntegrationDetail[] = [
  // LLM providers — kit-branded so the surface doesn't advertise specific vendor support
  { id: "i1", name: "Cortex Pro", category: "LLM Provider", description: "Flagship reasoning model with 200K context, tool-call streaming, and structured output.", status: "available", docsUrl: "/docs" },
  { id: "i2", name: "Cortex Reason", category: "LLM Provider", description: "Long-context analytical model for multi-step workflows and complex tool orchestration.", status: "available", docsUrl: "/docs" },
  { id: "i3", name: "Cortex Fast", category: "LLM Provider", description: "Low-latency model for high-volume routing, classification, and lightweight tool use.", status: "available", docsUrl: "/docs" },
  // Frameworks
  { id: "i4", name: "Agent SDK (TypeScript)", category: "Framework", description: "Typed SDK with native trace export, retry handlers, and approval-gate hooks.", status: "available", docsUrl: "/docs" },
  { id: "i5", name: "Agent SDK (Python)", category: "Framework", description: "Async Python SDK with first-class support for multi-agent orchestration patterns.", status: "available", docsUrl: "/docs" },
  { id: "i6", name: "Streaming Adapter", category: "Framework", description: "Server-sent-events adapter for token-by-token streaming with mid-stream tool calls.", status: "beta", docsUrl: "/docs" },
  { id: "i7", name: "Callback Bridge", category: "Framework", description: "Generic callback handler that captures trace events from any agent runtime.", status: "available", docsUrl: "/docs" },
  // Storage
  { id: "i8", name: "Vector Search", category: "Vector DB", description: "Built-in vector store with HNSW indexing, hybrid search, and per-tenant isolation.", status: "available", docsUrl: "/docs" },
  { id: "i9", name: "Agent State Store", category: "Database", description: "Durable conversation state, memory snapshots, and reproducible run replay.", status: "available", docsUrl: "/docs" },
  // DevOps / Comms
  { id: "i10", name: "Version Control Bridge", category: "DevOps", description: "PR-review, issue-triage, and CI annotation hooks via generic Git provider webhook.", status: "available", docsUrl: "/docs" },
  { id: "i11", name: "Team Chat Bridge", category: "Communication", description: "Approval requests, escalations, and slash commands routed to your team chat tool.", status: "available", docsUrl: "/docs" },
  { id: "i12", name: "On-call Alerting", category: "Alerting", description: "Page on-call when an agent crosses an approval gate or escalates a failure.", status: "available", docsUrl: "/docs" },
  // Observability
  { id: "i13", name: "Trace Export (OTLP)", category: "Observability", description: "OpenTelemetry-compatible trace export to any OTLP-compliant backend.", status: "available", docsUrl: "/docs" },
  { id: "i14", name: "Metrics Endpoint", category: "Observability", description: "Prometheus-compatible metrics endpoint for fleet-wide latency, cost, and error rate.", status: "available", docsUrl: "/docs" },
  // PM / Productivity
  { id: "i15", name: "Ticketing Sync", category: "Project Management", description: "Two-way sync with your issue tracker: create, comment and close from agent runs.", status: "beta", docsUrl: "/docs" },
  { id: "i16", name: "Knowledge Sync", category: "Productivity", description: "Continuous sync from your wiki and doc store into the retrieval-augmented context.", status: "available", docsUrl: "/docs" },
];

// ─── Status Page ──────────────────────────────────────────────────────────────

export interface StatusService {
  name: string;
  status: "operational" | "degraded" | "outage" | "maintenance";
  uptime30d: string;
}

export const statusServices: StatusService[] = [
  { name: "Agent Runtime", status: "operational", uptime30d: "99.99%" },
  { name: "Trace Ingestion", status: "operational", uptime30d: "99.98%" },
  { name: "Approval Gateway", status: "operational", uptime30d: "100%" },
  { name: "Dashboard & API", status: "operational", uptime30d: "99.97%" },
  { name: "Knowledge Base Sync", status: "degraded", uptime30d: "99.82%" },
  { name: "Webhook Delivery", status: "operational", uptime30d: "99.95%" },
];

export interface StatusIncident {
  id: string;
  title: string;
  status: "resolved" | "investigating" | "monitoring";
  date: string;
  description: string;
}

export const statusIncidents: StatusIncident[] = [
  { id: "si1", title: "Elevated Knowledge Base sync latency", status: "investigating", date: "Apr 10, 2026", description: "Some knowledge base syncs are taking longer than expected. Vector embedding pipeline is under investigation." },
  { id: "si2", title: "Dashboard API intermittent 503s", status: "resolved", date: "Apr 07, 2026", description: "Brief API instability due to database connection pool exhaustion. Resolved by scaling connection limits." },
  { id: "si3", title: "Scheduled maintenance: Trace storage migration", status: "resolved", date: "Apr 02, 2026", description: "Planned migration to new columnar storage backend. Zero downtime achieved." },
];
