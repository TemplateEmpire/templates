/* DEMO_CONTENT */
/*
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 */
"use client";

import { useId, useState } from "react";
import { Code2, ChevronDown, ChevronRight, Lock } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { CopyCodeBlock } from "@/components/ui/copy-code-block";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/lib/site-config";

const BASE_URL = SITE_CONFIG.api.baseUrl;

type HttpMethod = "GET" | "POST" | "DELETE" | "PATCH";

interface Endpoint {
  method: HttpMethod;
  path: string;
  description: string;
  auth: boolean;
  example: string;
}

interface EndpointGroup {
  name: string;
  endpoints: Endpoint[];
}

const METHOD_COLORS: Record<HttpMethod, string> = {
  GET: "text-severity-success bg-severity-success/10",
  POST: "text-severity-info bg-severity-info/10",
  DELETE: "text-severity-error bg-severity-error/10",
  PATCH: "text-severity-warning bg-severity-warning/10",
};

const GROUPS: EndpointGroup[] = [
  {
    name: "Chat Completions",
    endpoints: [
      {
        method: "POST",
        path: "/chat/completions",
        description: "Create a model response for the given conversation.",
        auth: true,
        example: `{
  "model": "${SITE_CONFIG.slug}-pro",
  "messages": [
    { "role": "system", "content": "You are a helpful assistant." },
    { "role": "user", "content": "Explain RAG in one paragraph." }
  ],
  "max_tokens": 256,
  "temperature": 0.7
}`,
      },
      {
        method: "GET",
        path: "/models",
        description: "List all available models you can use.",
        auth: true,
        example: `// No body required
// Returns array of model objects`,
      },
    ],
  },
  {
    name: "Files & RAG",
    endpoints: [
      {
        method: "POST",
        path: "/files",
        description: "Upload a file for use with RAG retrieval or fine-tuning.",
        auth: true,
        example: `// multipart/form-data
{
  "file": <binary>,
  "purpose": "rag"
}`,
      },
      {
        method: "GET",
        path: "/files",
        description: "List all uploaded files for your account.",
        auth: true,
        example: `// No body required`,
      },
      {
        method: "DELETE",
        path: "/files/{file_id}",
        description: "Permanently delete an uploaded file.",
        auth: true,
        example: `// No body required
// DELETE /files/file_abc123`,
      },
    ],
  },
  {
    name: "API Keys",
    endpoints: [
      {
        method: "POST",
        path: "/api-keys",
        description: "Create a new API key.",
        auth: true,
        example: `{
  "name": "Production key",
  "scopes": ["chat", "files"]
}`,
      },
      {
        method: "GET",
        path: "/api-keys",
        description: "List all API keys for your account (values masked).",
        auth: true,
        example: `// No body required`,
      },
      {
        method: "DELETE",
        path: "/api-keys/{key_id}",
        description: "Revoke an API key immediately.",
        auth: true,
        example: `// No body required`,
      },
    ],
  },
  {
    name: "Usage",
    endpoints: [
      {
        method: "GET",
        path: "/usage",
        description: "Retrieve token usage for your account, optionally filtered by date range.",
        auth: true,
        example: `// Query params: ?start=2025-01-01&end=2025-01-31`,
      },
    ],
  },
];

function EndpointRow({ endpoint }: { endpoint: Endpoint }) {
  const [open, setOpen] = useState(false);
  const colorClass = METHOD_COLORS[endpoint.method];
  const panelId = useId();

  return (
    <div className="border-b border-(--glass-5) last:border-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 px-5 py-4 text-left transition-colors hover:bg-(--glass-3)"
        aria-expanded={open}
        aria-controls={panelId}
      >
        <span className={`shrink-0 rounded px-2 py-0.5 font-mono text-xs font-bold ${colorClass}`}>
          {endpoint.method}
        </span>
        <span className="flex-1 font-mono text-sm text-(--text-primary)">{endpoint.path}</span>
        {endpoint.auth && <Lock className="h-3.5 w-3.5 text-(--text-tertiary)" aria-label="Requires authentication" />}
        {open ? (
          <ChevronDown className="h-4 w-4 shrink-0 text-(--text-tertiary)" />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0 text-(--text-tertiary)" />
        )}
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="border-t border-(--glass-5) px-5 pb-5 pt-4 bg-(--bg-deep)/40"
      >
        <p className="mb-4 text-sm text-(--text-secondary)">{endpoint.description}</p>
        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-(--text-tertiary)">Request body</p>
        <CopyCodeBlock code={endpoint.example} language="json" />
        <p className="mt-3 text-xs text-(--text-tertiary)">
          Base URL: <span className="font-mono text-(--text-secondary)">{BASE_URL}</span>
        </p>
      </div>
    </div>
  );
}

export default function ApiReferencePage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">

      <section className="relative px-6 pt-32 pb-16">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="hidden dark:block h-full w-full">
            <AmbientGlow centre={[0.5, 0.3]} radius={[0.5, 0.35]} intensity={0.09} />
          </div>
          <div className="dark:hidden absolute left-1/2 top-0 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-(--brand-accent)/6 blur-[120px]" />
        </div>
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            API Reference
          </p>
          <h1 className="mb-5 font-display text-4xl font-normal tracking-tight md:text-5xl">
            REST API
          </h1>
          <p className="text-base text-(--text-secondary) max-w-xl mx-auto leading-relaxed">
            All endpoints require an{" "}
            <code className="rounded bg-(--glass-8) px-1.5 py-0.5 font-mono text-sm text-(--brand-accent-text)">
              Authorization: Bearer &lt;key&gt;
            </code>{" "}
            header. Base URL:{" "}
            <code className="rounded bg-(--glass-8) px-1.5 py-0.5 font-mono text-sm">{BASE_URL}</code>
          </p>
        </div>
      </section>

      <section className="px-6 pb-24">
        <div className="mx-auto max-w-3xl space-y-6">
          {GROUPS.map((group, i) => (
            <div
              key={group.name}
              className="overflow-hidden rounded-2xl border border-(--glass-8) bg-(--bg-surface) animate-enter"
              style={{ animationDelay: `${i * 0.06}s` }}
            >
              <div className="flex items-center gap-2 border-b border-(--glass-8) px-5 py-3">
                <Code2 className="h-4 w-4 text-(--brand-accent-text)" />
                <span className="text-sm font-semibold text-(--text-primary)">{group.name}</span>
              </div>
              {group.endpoints.map((ep) => (
                <EndpointRow key={`${ep.method}-${ep.path}`} endpoint={ep} />
              ))}
            </div>
          ))}
        </div>
      </section>

      </main>
      <Footer />
    </>
  );
}
