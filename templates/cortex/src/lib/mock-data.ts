// ─── Agent Data ──────────────────────────────────────────────────────────────

export type AgentStatus = "running" | "idle" | "error" | "paused";

export interface Agent {
  id: string;
  name: string;
  status: AgentStatus;
  model: string;
  tasks: number;
  lastAction: string;
  lastActionAt: string;
  successRate: number;
  tokensUsed: number;
  tools: string[];
}

export const agents: Agent[] = [
  {
    id: "agt-001",
    name: "Research Coordinator",
    status: "running",
    model: "Cortex Pro",
    tasks: 3,
    lastAction: "Querying web search tool",
    lastActionAt: "2s ago",
    successRate: 97,
    tokensUsed: 142800,
    tools: ["web_search", "read_file", "summarize"],
  },
  {
    id: "agt-002",
    name: "Code Review Agent",
    status: "idle",
    model: "Cortex Reason",
    tasks: 0,
    lastAction: "Completed PR #1284 review",
    lastActionAt: "8m ago",
    successRate: 100,
    tokensUsed: 89400,
    tools: ["read_file", "write_file", "run_tests"],
  },
  {
    id: "agt-003",
    name: "Customer Support Bot",
    status: "running",
    model: "Cortex Fast",
    tasks: 12,
    lastAction: "Generating response to ticket #4491",
    lastActionAt: "just now",
    successRate: 94,
    tokensUsed: 380200,
    tools: ["knowledge_base", "ticket_api", "escalate"],
  },
  {
    id: "agt-004",
    name: "Data Pipeline Monitor",
    status: "error",
    model: "Cortex Pro",
    tasks: 0,
    lastAction: "Timeout on S3 data fetch",
    lastActionAt: "3m ago",
    successRate: 88,
    tokensUsed: 22100,
    tools: ["sql_query", "s3_read", "alert"],
  },
  {
    id: "agt-005",
    name: "Marketing Copywriter",
    status: "paused",
    model: "Cortex Lite",
    tasks: 1,
    lastAction: "Waiting for brand guide upload",
    lastActionAt: "2h ago",
    successRate: 91,
    tokensUsed: 56700,
    tools: ["write_file", "image_search", "publish_cms"],
  },
  {
    id: "agt-006",
    name: "Security Auditor",
    status: "running",
    model: "Cortex Reason+",
    tasks: 2,
    lastAction: "Scanning repo for vulnerabilities",
    lastActionAt: "45s ago",
    successRate: 96,
    tokensUsed: 34900,
    tools: ["read_file", "run_scanner", "generate_report"],
  },
];

// ─── Trace Data ───────────────────────────────────────────────────────────────

export type TraceStepType = "thought" | "tool_call" | "tool_result" | "response";

export interface TraceStep {
  id: string;
  type: TraceStepType;
  content: string;
  tool?: string;
  durationMs?: number;
  timestamp: string;
}

export const traceSteps: TraceStep[] = [
  {
    id: "t1",
    type: "thought",
    content:
      "The user wants a competitive analysis of AI coding assistants. I should search for recent data on CodePilot AI, Glide IDE, and Driftwave. I'll start with a web search for market share and pricing data.",
    timestamp: "14:23:01.102",
    durationMs: 340,
  },
  {
    id: "t2",
    type: "tool_call",
    content: `web_search({ query: "AI coding assistant market share 2025 comparison" })`,
    tool: "web_search",
    timestamp: "14:23:01.442",
    durationMs: 1820,
  },
  {
    id: "t3",
    type: "tool_result",
    content: `[{"title":"CodePilot AI expands enterprise plan","snippet":"..."},{"title":"Glide IDE announces new pricing tiers","snippet":"..."},{"title":"Driftwave ships its desktop IDE","snippet":"..."}]`,
    tool: "web_search",
    timestamp: "14:23:03.262",
    durationMs: 80,
  },
  {
    id: "t4",
    type: "thought",
    content:
      "Good results. Now I need to compare pricing models to complete the analysis.",
    timestamp: "14:23:03.342",
    durationMs: 280,
  },
  {
    id: "t5",
    type: "tool_call",
    content: `web_search({ query: "AI coding assistant pricing 2025 CodePilot Glide Driftwave" })`,
    tool: "web_search",
    timestamp: "14:23:03.622",
    durationMs: 1640,
  },
  {
    id: "t6",
    type: "tool_result",
    content: `[{"title":"Glide IDE Pro plan","snippet":"..."},{"title":"CodePilot AI Individual plan","snippet":"..."},{"title":"Driftwave free tier available","snippet":"..."}]`,
    tool: "web_search",
    timestamp: "14:23:05.262",
    durationMs: 60,
  },
  {
    id: "t7",
    type: "thought",
    content:
      "Sufficient data collected. I'll write the report now as a structured markdown file with executive summary, comparison table, pricing analysis, and recommendation.",
    timestamp: "14:23:05.322",
    durationMs: 420,
  },
  {
    id: "t8",
    type: "tool_call",
    content: `write_file({ path: "reports/ai-coding-tools-2025.md", content: "# AI Coding Assistant Analysis..." })`,
    tool: "write_file",
    timestamp: "14:23:05.742",
    durationMs: 240,
  },
  {
    id: "t9",
    type: "tool_result",
    content: `{ "success": true, "path": "reports/ai-coding-tools-2025.md", "bytes": 4821 }`,
    tool: "write_file",
    timestamp: "14:23:05.982",
    durationMs: 20,
  },
  {
    id: "t10",
    type: "response",
    content:
      "Completed. The competitive analysis is saved to `reports/ai-coding-tools-2025.md`.\n\n**Market Leaders:** CodePilot AI (enterprise focus), Glide IDE (developer satisfaction), Driftwave (free tier reach).\n\n**Recommendation:** Differentiate on a stronger security posture and audit logging for enterprise buyers.",
    timestamp: "14:23:06.048",
    durationMs: 1280,
  },
];

// ─── Approval Data ────────────────────────────────────────────────────────────

export type RiskLevel = "low" | "medium" | "high";

export interface ApprovalItem {
  id: string;
  agentName: string;
  action: string;
  context: string;
  risk: RiskLevel;
  requestedAt: string;
  details: string;
}

export const approvals: ApprovalItem[] = [
  {
    id: "apr-001",
    agentName: "Data Pipeline Monitor",
    action: `DELETE stale_records FROM analytics.events WHERE age > 90d`,
    context:
      "Routine cleanup per data retention policy. Removes records older than 90 days.",
    risk: "high",
    requestedAt: "2m ago",
    details:
      "Affected rows: ~2.4 M. Table: analytics.events. Backup available: YES (6h old).",
  },
  {
    id: "apr-002",
    agentName: "Marketing Copywriter",
    action: "Publish blog post: 'How We Reduced Churn by 40%'",
    context: "Scheduled post. Draft reviewed internally. Requires CMS publish.",
    risk: "low",
    requestedAt: "8m ago",
    details:
      "Target URL: /blog/reduce-churn. SEO title and canonical URL set. OG image ready.",
  },
  {
    id: "apr-003",
    agentName: "Security Auditor",
    action: "Open public issue with full CVE report",
    context:
      "3 moderate CVEs found in dependency tree. Agent wants to create a public issue on an open-source repo.",
    risk: "medium",
    requestedAt: "14m ago",
    details:
      "CVEs: 2024-4109 (lodash), 2024-7832 (axios), 2025-1201 (next). Repo is public.",
  },
];

// ─── DAG Data ─────────────────────────────────────────────────────────────────

export interface DAGNode {
  id: string;
  label: string;
  type: "orchestrator" | "agent" | "tool" | "output";
  x: number;
  y: number;
}

export interface DAGEdge {
  id: string;
  from: string;
  to: string;
}

export const dagNodes: DAGNode[] = [
  { id: "orch", label: "Orchestrator", type: "orchestrator", x: 290, y: 24 },
  { id: "agt1", label: "Research Agent", type: "agent", x: 60, y: 140 },
  { id: "agt2", label: "Analyst Agent", type: "agent", x: 290, y: 140 },
  { id: "agt3", label: "Writer Agent", type: "agent", x: 520, y: 140 },
  { id: "tool1", label: "web_search", type: "tool", x: 20, y: 270 },
  { id: "tool2", label: "sql_query", type: "tool", x: 200, y: 270 },
  { id: "tool3", label: "write_file", type: "tool", x: 390, y: 270 },
  { id: "tool4", label: "publish_cms", type: "tool", x: 560, y: 270 },
  { id: "out", label: "Final Report", type: "output", x: 290, y: 380 },
];

export const dagEdges: DAGEdge[] = [
  { id: "e1", from: "orch", to: "agt1" },
  { id: "e2", from: "orch", to: "agt2" },
  { id: "e3", from: "orch", to: "agt3" },
  { id: "e4", from: "agt1", to: "tool1" },
  { id: "e5", from: "agt2", to: "tool2" },
  { id: "e6", from: "agt3", to: "tool3" },
  { id: "e7", from: "agt3", to: "tool4" },
  { id: "e8", from: "agt1", to: "out" },
  { id: "e9", from: "agt2", to: "out" },
  { id: "e10", from: "agt3", to: "out" },
];

// ─── Blog Posts ───────────────────────────────────────────────────────────────

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: number;
  author: string;
  authorRole: string;
  tags: string[];
}

export const blogPosts: BlogPost[] = [
  {
    slug: "building-reliable-multi-agent-systems",
    title: "Building Reliable Multi-Agent Systems at Scale",
    excerpt:
      "Lessons from orchestrating 50+ production agents: failure cascades, token budgets, and human-in-the-loop gate design.",
    date: "2026-02-28",
    readTime: 12,
    author: "Maya Patel",
    authorRole: "Head of Engineering",
    tags: ["engineering", "agents", "reliability"],
  },
  {
    slug: "reasoning-traces-debugging-ai",
    title: "Why Reasoning Traces Are the Future of AI Debugging",
    excerpt:
      "Exposing internal reasoning steps transforms how teams debug and build trust in AI systems.",
    date: "2026-02-14",
    readTime: 8,
    author: "James Okonkwo",
    authorRole: "AI Safety Lead",
    tags: ["debugging", "transparency", "AI safety"],
  },
  {
    slug: "human-in-the-loop-approval-patterns",
    title: "5 Patterns for Human-in-the-Loop Approval Gates",
    excerpt:
      "How to classify risk, set approval thresholds, and keep humans appropriately in control of autonomous agents.",
    date: "2026-01-30",
    readTime: 10,
    author: "Sofia Chen",
    authorRole: "Product Manager",
    tags: ["HITL", "governance", "patterns"],
  },
  {
    slug: "token-economy-agent-systems",
    title: "Token Economy: Managing LLM Costs at Agent Scale",
    excerpt:
      "When agents spawn sub-agents that spawn more agents, costs compound exponentially. How we keep them in check.",
    date: "2026-01-15",
    readTime: 9,
    author: "Maya Patel",
    authorRole: "Head of Engineering",
    tags: ["cost", "optimization", "infrastructure"],
  },
  {
    slug: "dag-visualization-orchestration",
    title: "Visualising Agent Orchestration With Live DAG Graphs",
    excerpt:
      "How we built the Cortex workflow visualiser: SVG rendering, live update strategies, and performance at scale.",
    date: "2025-12-20",
    readTime: 15,
    author: "Ryo Tanaka",
    authorRole: "Frontend Engineer",
    tags: ["visualization", "frontend", "engineering"],
  },
  {
    slug: "ai-governance-2026",
    title: "AI Governance in 2026: What Agent Teams Need to Know",
    excerpt:
      "EU AI Act, SOC 2 for AI, and new audit log requirements. A practical guide for agent platform operators.",
    date: "2025-12-05",
    readTime: 11,
    author: "James Okonkwo",
    authorRole: "AI Safety Lead",
    tags: ["compliance", "governance", "EU AI Act"],
  },
];

// ─── Context Files ────────────────────────────────────────────────────────────

export type ContextFileType = "pdf" | "excel" | "image" | "text";

export interface ContextFile {
  id: string;
  name: string;
  type: ContextFileType;
  size: string;
  preview: string;
  meta: string;
}

export const contextFiles: ContextFile[] = [
  {
    id: "cf1",
    name: "requirements.pdf",
    type: "pdf",
    size: "1.2 MB",
    preview:
      "Project Requirements v3.2\n\nExecutive Summary\n\nThis document outlines the technical requirements for the Q2 platform release...",
    meta: "14 pages",
  },
  {
    id: "cf2",
    name: "sales-data-q1.xlsx",
    type: "excel",
    size: "340 KB",
    preview:
      "| Month | Revenue  | Units  | Region |\n|-------|----------|--------|--------|\n| Jan   | $1.24M   | 8,400  | NA     |\n| Feb   | $1.41M   | 9,120  | NA     |",
    meta: "4,820 rows",
  },
  {
    id: "cf3",
    name: "product-screenshot.png",
    type: "image",
    size: "780 KB",
    preview: "[Product dashboard screenshot, 2880×1800px]",
    meta: "2880 × 1800",
  },
  {
    id: "cf4",
    name: "architecture-notes.txt",
    type: "text",
    size: "12 KB",
    preview:
      "System Architecture Notes (draft)\n\n## Components\n1. Agent Registry Service\n2. Task Queue (Redis)\n3. Vector Store (Pinecone)\n4. Approval Gateway...",
    meta: "plain text",
  },
];

// ─── Integrations ─────────────────────────────────────────────────────────────

export interface Integration {
  name: string;
  category: string;
}

// DEMO_CONTENT — integration trust-bar for the homepage. Names are
// DELIBERATELY FICTIONAL so the kit does not advertise vendor support
// it cannot guarantee or risk a trademark conflict for developers. Each
// chip pairs a sharp, distinctive name with a category for the SVG
// glyph dictionary in src/components/sections/integration-logos.tsx.
// Replace with your real integration names before publishing.
export const integrations: Integration[] = [
  { name: "Anvil Router", category: "LLM" },
  { name: "Helio Vector", category: "Vector DB" },
  { name: "Stack Memory", category: "Database" },
  { name: "Glyph SDK", category: "Framework" },
  { name: "Forge Eval", category: "Framework" },
  { name: "Cortex Cipher", category: "Framework" },
  { name: "Beacon Tracing", category: "Observability" },
  { name: "Pulse Webhooks", category: "Eventing" },
  { name: "Quartz Schedule", category: "Workflow" },
  { name: "Marble Knowledge", category: "Knowledge" },
  { name: "Keyring Auth", category: "Identity" },
  { name: "Wire Channels", category: "Comms" },
];
