/* DEMO_CONTENT */
/*
 * Demo seed data for the agents screen. MCP server names are functional
 * capability labels rather than real third-party products. Replace with your
 * own server list and confirm trademark-usage rules before using real product
 * names.
 */
import { Code, BookOpen, TestTube, Globe, Shield, Zap, Server, Puzzle } from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */

export interface McpServer {
  id: string;
  name: string;
  url: string;
  transport: "stdio" | "sse" | "streamable-http";
  status: "connected" | "disconnected" | "error";
  tools: number;
  lastPing: string;
  enabled: boolean;
}

export interface AgentSkill {
  id: string;
  name: string;
  description: string;
  trigger: string;
  category: string;
  icon: typeof Code;
  color: string;
  enabled: boolean;
  author: string;
}

/* ------------------------------------------------------------------ */
/*  Demo data                                                         */
/* ------------------------------------------------------------------ */

export const INITIAL_SERVERS: McpServer[] = [
  { id: "1", name: "Local Filesystem", url: "filesystem-mcp --stdio", transport: "stdio", status: "connected", tools: 24, lastPing: "2s ago", enabled: true },
  { id: "2", name: "Web Search", url: "https://search.example.test/mcp", transport: "streamable-http", status: "connected", tools: 8, lastPing: "5s ago", enabled: true },
  { id: "3", name: "Shell Runner", url: "shell-mcp --stdio", transport: "stdio", status: "connected", tools: 12, lastPing: "3s ago", enabled: true },
  { id: "4", name: "Vector Store", url: "vector-mcp --stdio", transport: "stdio", status: "disconnected", tools: 3, lastPing: "-", enabled: false },
  { id: "5", name: "Knowledge Base", url: "https://kb.example.test/mcp", transport: "streamable-http", status: "error", tools: 0, lastPing: "Timeout", enabled: true },
];

export const INITIAL_SKILLS: AgentSkill[] = [
  { id: "1", name: "Code Review", description: "Automated code review with OWASP security checks, performance analysis, and style compliance", trigger: "review, PR, diff", category: "Development", icon: Code, color: "text-severity-info bg-severity-info/10", enabled: true, author: "Built-in" },
  { id: "2", name: "Documentation Writer", description: "Generate technical docs, API references, and README files from source code", trigger: "docs, document, readme", category: "Development", icon: BookOpen, color: "text-severity-success bg-severity-success/10", enabled: true, author: "Built-in" },
  { id: "3", name: "Test Generator", description: "Create unit, integration, and e2e tests with full coverage analysis", trigger: "test, spec, coverage", category: "Testing", icon: TestTube, color: "text-[var(--model-violet)] bg-[var(--model-violet)]/10", enabled: true, author: "Built-in" },
  { id: "4", name: "Web Research", description: "Search the web, fetch pages, and synthesize information from multiple sources", trigger: "search, research, lookup", category: "Research", icon: Globe, color: "text-severity-warning bg-severity-warning/10", enabled: true, author: "Community" },
  { id: "5", name: "Security Audit", description: "Scan code for vulnerabilities, check dependencies, and enforce security policies", trigger: "security, audit, CVE", category: "Security", icon: Shield, color: "text-severity-error bg-severity-error/10", enabled: false, author: "Built-in" },
  { id: "6", name: "Performance Profiler", description: "Analyze runtime performance, identify bottlenecks, and suggest optimizations", trigger: "perf, slow, optimize", category: "DevOps", icon: Zap, color: "text-[var(--model-blue)] bg-[var(--model-blue)]/10", enabled: false, author: "Community" },
];

export const TABS = [
  { id: "servers" as const, label: "MCP Servers", icon: Server, count: 5 },
  { id: "skills" as const, label: "Agent Skills", icon: Puzzle, count: 6 },
];

export type TabId = "servers" | "skills";

export const TRANSPORT_OPTIONS = ["stdio", "sse", "streamable-http"] as const;
export const SKILL_CATEGORIES = ["All", "Development", "Testing", "Research", "Security", "DevOps"];

/* ------------------------------------------------------------------ */
/*  Status helpers                                                    */
/* ------------------------------------------------------------------ */

export function getServerBorderClass(status: McpServer["status"]): string {
  if (status === "error") return "border-severity-error/20";
  if (status === "connected") return "border-(--glass-5) hover:border-(--glass-10)";
  return "border-(--glass-5) hover:border-(--glass-10)";
}

export function getStatusIndicatorClass(status: McpServer["status"]): string {
  if (status === "connected") return "bg-severity-success/10";
  if (status === "error") return "bg-severity-error/10";
  return "bg-(--glass-5)";
}

export function getStatusIconClass(status: McpServer["status"]): string {
  if (status === "connected") return "text-severity-success";
  if (status === "error") return "text-severity-error";
  return "text-(--text-tertiary)";
}

export function getStatusBadgeClass(status: McpServer["status"]): string {
  if (status === "connected") return "bg-severity-success/10 text-severity-success";
  if (status === "error") return "bg-severity-error/10 text-severity-error";
  return "border border-(--glass-15) text-(--text-secondary)";
}
