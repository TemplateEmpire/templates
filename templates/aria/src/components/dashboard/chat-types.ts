/* DEMO_CONTENT */
/*
 * Type definitions + DEMO_CONVERSATIONS data for the dashboard chat demo.
 *
 * The DEMO_CONVERSATIONS array contains scripted chat threads that render
 * on first dashboard load. Developers MUST replace every conversation, sample
 * message, retrieval-context document, and model name with their own
 * content before publishing. The defaults illustrate UI states only:
 * none of the financial figures, retrieval matches, or product details
 * are real and they must NOT be presented as such.
 *
 * Specifically check:
 *   - DEMO_CONVERSATIONS[*].messages: sample assistant/user turns
 *   - DEMO_CONVERSATIONS[*].messages[*].contexts: fictional RAG sources
 *     (e.g. "Q4 2025 Financial Results.pdf"). Replace with your own
 *     retrieval store before going live.
 *   - DEMO_CONVERSATIONS[*].model - model labels follow `SITE_CONFIG.name`
 *     (Fast / Pro / Reason / Vision tiers). A brand rename via SITE_CONFIG
 *     cascades here automatically. When wiring a real backend, swap these
 *     for whichever provider you ship and confirm trademark-usage rules
 *     on each provider's brand-guidelines page.
 *
 * See DEMO_CONTENT.md for the complete rebrand checklist.
 */
import type { LucideIcon } from "lucide-react";
import {
  Globe, Database, Terminal, FileText, Shield,
  Code2, Puzzle, Zap, BrainCircuit, Wrench,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

const MODEL_PRO = `${SITE_CONFIG.name} Pro`;
const MODEL_REASON = `${SITE_CONFIG.name} Reason`;
const MODEL_FAST = `${SITE_CONFIG.name} Fast`;
const MODEL_VISION = `${SITE_CONFIG.name} Vision`;

export interface Attachment {
  id: string;
  name: string;
  type: "image" | "file";
  size: string;
  preview?: string; // data-URL for image thumbnails
}

export interface SlashCommand {
  command: string;
  label: string;
  description: string;
  icon: LucideIcon;
  category: "mcp" | "skill" | "create";
}

export interface MessageContext {
  id: string;
  title: string;
  source: string;
  matchScore?: number;
  preview: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  model?: string;
  attachments?: Attachment[];
  contexts?: MessageContext[];
  isStreaming?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  preview: string;
  model: string;
  messageCount: number;
  updatedAt: string;
  messages: Message[];
}

export const MODELS = [MODEL_PRO, MODEL_REASON, MODEL_FAST, MODEL_VISION] as const;

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const SUGGESTIONS = [
  "Write a blog post outline",
  "Summarize this document",
  "Generate marketing copy",
  "Help me brainstorm ideas",
  "Analyze this data set",
  "Draft an outreach email",
];

export const CATEGORY_LABELS: Record<SlashCommand["category"], string> = {
  mcp: "MCP Servers",
  skill: "Skills",
  create: "Create",
};

export const SLASH_COMMANDS: SlashCommand[] = [
  { command: "/repository",   label: "Repository MCP",    description: "Search repositories, issues, and pull requests", icon: Globe, category: "mcp" },
  { command: "/database",     label: "Database",          description: "Query & explore your database",        icon: Database,     category: "mcp" },
  { command: "/browser",      label: "Browser",           description: "Navigate & scrape web pages",          icon: Globe,        category: "mcp" },
  { command: "/terminal",     label: "Terminal",          description: "Run shell commands",                   icon: Terminal,     category: "mcp" },
  { command: "/filesystem",   label: "File System",       description: "Read, write & search files",          icon: FileText,     category: "mcp" },
  { command: "/security",     label: "Security Scanner",  description: "OWASP / vulnerability analysis",       icon: Shield,       category: "mcp" },
  { command: "/code-review",  label: "Code Review",       description: "Review diffs for quality & security",  icon: Code2,        category: "skill" },
  { command: "/playwright",   label: "Playwright",        description: "Browser automation & E2E tests",       icon: Puzzle,       category: "skill" },
  { command: "/animation",    label: "UI Animations",     description: "Motion (motion/react) & CSS animations",       icon: Zap,          category: "skill" },
  { command: "/architect",    label: "Architect",         description: "System design & architecture",         icon: BrainCircuit, category: "skill" },
  { command: "/create-mcp",   label: "Create MCP Server", description: "Scaffold a new MCP server project",    icon: Wrench,       category: "create" },
  { command: "/create-skill", label: "Create Skill",      description: "Create a reusable agent skill",        icon: Zap,          category: "create" },
];

/** CUSTOMISE: Replace with your API call. */
export const DEMO_CONVERSATIONS: Conversation[] = [
  {
    id: "conv-1",
    title: "Product launch announcement",
    preview: "Here are a few social post options...",
    model: MODEL_PRO,
    messageCount: 5,
    updatedAt: "Just now",
    messages: [
      { id: "1", role: "assistant", content: "Hello! I'm your AI assistant powered by cutting-edge language models. I can help you with content generation, analysis, coding, research, and much more. What would you like to work on today?", timestamp: "10:00 AM", model: MODEL_PRO },
      { id: "2", role: "user", content: "Can you help me draft a product launch announcement for our new AI-powered analytics dashboard?", timestamp: "10:01 AM" },
      { id: "3", role: "assistant", content: "Of course! Here's a draft for your product launch announcement:\n\n**Introducing Analytics AI: Your Data, Supercharged** 🚀\n\nWe're thrilled to announce the launch of our AI-powered analytics dashboard, designed to transform how your team understands and acts on data.\n\n**Key Features:**\n- **Natural Language Queries**: Ask questions in plain English and get instant insights\n- **Predictive Forecasting**: AI-driven models that anticipate trends before they happen\n- **Automated Reports**: Smart summaries delivered to your inbox weekly\n- **Real-time Anomaly Detection**: Get alerts the moment something unusual occurs\n\nAvailable starting today for all Pro and Enterprise customers. Start your free trial at dashboard.example.com.\n\nWant me to adjust the tone, add more details, or create variations for different channels?", timestamp: "10:01 AM", model: MODEL_PRO, contexts: [
        { id: "doc-1", title: "Product Features Spec - Analytics V2", source: "Docs Workspace", preview: "V2 features include Natural Language Queries via a hosted AI model, Predictive Forecasting using ensemble time-series models, and Anomaly Detection for unusual metrics...", matchScore: 98 },
        { id: "doc-2", title: "Brand Guidelines Q1", source: "Cloud Drive", preview: "Our brand tone should always remain confident, direct, and aspirational. Use emojis sparingly but impactfully on new feature launches.", matchScore: 85 }
      ] },
      { id: "4", role: "user", content: "This is great! Can you make a shorter version for social?", timestamp: "10:02 AM" },
      { id: "5", role: "assistant", content: `Here are a few short social post options:\n\n**Option 1:**\nIntroducing ${SITE_CONFIG.name} Analytics - ask your data anything in plain English, get instant insights, and see what needs attention next. Available for Pro and Enterprise.\n\n**Option 2:**\nYour data just got easier to read. ${SITE_CONFIG.name} Analytics turns raw numbers into clear, narrated insights - no SQL required.\n\n**Option 3:**\nWe shipped a faster way to understand product metrics: natural-language queries, anomaly alerts, and weekly summaries your team can act on.\n\nWhich one resonates? I can tighten any of them.`, timestamp: "10:02 AM", model: MODEL_PRO },
    ],
  },
  {
    id: "conv-2",
    title: "Quarterly earnings summary",
    preview: "Revenue grew NN% YoY to $X.XB...",
    model: MODEL_REASON,
    messageCount: 8,
    updatedAt: "2h ago",
    messages: [
      { id: "c2-1", role: "assistant", content: "Hello! How can I help you today?", timestamp: "8:15 AM", model: MODEL_REASON },
      { id: "c2-2", role: "user", content: "Summarize our Q4 earnings report, focusing on the highlights.", timestamp: "8:16 AM" },
      { id: "c2-3", role: "assistant", content: "Here's a concise Q4 earnings summary based on the document you shared:\n\n**Revenue:** $X.XB (+NN% YoY)\n**Net Income:** $XXXM (+NN% YoY)\n**EPS:** $X.XX (vs estimate $X.XX)\n\n**Highlights:**\n- Enterprise grew NN%, now NN% of total revenue\n- Annual contracts up NN% to N,NNN active customers\n- Free cash flow of $X.XB, up from $XXXM\n- Guidance for FY20XX: $XX-XX.XB\n\nWant me to draft the stakeholder letter or earnings call script?", timestamp: "8:16 AM", model: MODEL_REASON, contexts: [
        { id: "doc-3", title: "Q4 20XX Earnings - Draft Analysis.pdf", source: "Workspace Drive", preview: "Q4 revenue of $X.XB, up NN% YoY. EPS reached $X.XX against $X.XX consensus. Margin expansion was driven by Pro-tier mix shift. Full table on page 4 of source document.", matchScore: 100 }
      ] },
    ],
  },
  {
    id: "conv-3",
    title: "Marketing copy for landing page",
    preview: "Here's a hero section that converts…",
    model: MODEL_PRO,
    messageCount: 12,
    updatedAt: "Yesterday",
    messages: [
      { id: "c3-1", role: "assistant", content: "Hello! How can I help you today?", timestamp: "3:00 PM", model: MODEL_PRO },
    ],
  },
  {
    id: "conv-4",
    title: "Python API client refactor",
    preview: "I'd suggest using async/await with…",
    model: MODEL_REASON,
    messageCount: 15,
    updatedAt: "Yesterday",
    messages: [
      { id: "c4-1", role: "assistant", content: "Hello! How can I help you today?", timestamp: "11:30 AM", model: MODEL_REASON },
    ],
  },
  {
    id: "conv-5",
    title: "SEO meta descriptions batch",
    preview: "Here are 20 optimized descriptions…",
    model: MODEL_FAST,
    messageCount: 4,
    updatedAt: "2 days ago",
    messages: [
      { id: "c5-1", role: "assistant", content: "Hello! How can I help you today?", timestamp: "9:00 AM", model: MODEL_FAST },
    ],
  },
  {
    id: "conv-6",
    title: "Investor update email draft",
    preview: "Dear Investors, I'm pleased to share…",
    model: MODEL_PRO,
    messageCount: 6,
    updatedAt: "3 days ago",
    messages: [
      { id: "c6-1", role: "assistant", content: "Hello! How can I help you today?", timestamp: "2:45 PM", model: MODEL_PRO },
    ],
  },
  {
    id: "conv-7",
    title: "Competitor analysis framework",
    preview: "Here's a structured approach to…",
    model: MODEL_REASON,
    messageCount: 9,
    updatedAt: "Last week",
    messages: [
      { id: "c7-1", role: "assistant", content: "Hello! How can I help you today?", timestamp: "4:20 PM", model: MODEL_REASON },
    ],
  },
];
