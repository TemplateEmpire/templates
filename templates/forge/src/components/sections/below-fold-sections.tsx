"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { METHOD_COLORS, getEndpointData } from "@/app/dashboard/playground/_components/playground-data";
import { cn } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/site-config";
import { Skeleton } from "@/components/ui/skeleton";

// Strip any trailing version segment (/v1, /v2, …) from the base URL so the
// already-versioned endpoint paths (e.g. /v1/events) can be appended directly.
const API_ORIGIN = SITE_CONFIG.api.baseUrl.replace(/\/v\d+\/?$/, "");

/**
 * Below-fold marketing sections — code-split via `next/dynamic` with
 * `ssr: false` to keep their JS (GSAP, motion, etc.) out of the home-page
 * initial chunk. Each `dynamic()` call ships a `loading` skeleton placeholder
 * sized to the rendered section so we reserve layout space (no CLS) and
 * keyboard users hitting Tab can still reach footer/legal links while the
 * chunk is in flight.
 *
 * Previously this file gated rendering behind scroll / wheel / pointer /
 * key / touch events and returned `null` until interaction. That was
 * SEO-hostile (Googlebot's headless renderer never triggers those events,
 * so chunks never executed and content never rendered for crawlers) and
 * a11y-hostile (keyboard-only users couldn't reach the footer because Tab
 * fires `keydown` only on focusable targets — and there were none rendered
 * yet). The skeleton-loading pattern is the proper fix.
 */
const MetricsBar = dynamic(() => import("./metrics-bar").then((m) => ({ default: m.MetricsBar })), {
  ssr: false,
  loading: () => <Skeleton className="h-[200px] md:h-[180px] w-full" aria-hidden />,
});
const HowItWorks = dynamic(() => import("./how-it-works").then((m) => ({ default: m.HowItWorks })), {
  ssr: false,
  loading: () => <Skeleton className="h-[900px] md:h-[420px] w-full" aria-hidden />,
});
const ApiFlowSection = dynamic(() => import("./api-flow-section").then((m) => ({ default: m.ApiFlowSection })), {
  ssr: false,
  loading: () => <Skeleton className="h-[600px] md:h-[360px] w-full" aria-hidden />,
});
const FeaturesGrid = dynamic(() => import("./features-grid").then((m) => ({ default: m.FeaturesGrid })), {
  ssr: false,
  loading: () => <Skeleton className="h-[1200px] md:h-[700px] w-full" aria-hidden />,
});
const SdkLanguages = dynamic(() => import("./sdk-languages").then((m) => ({ default: m.SdkLanguages })), {
  ssr: false,
  loading: () => <Skeleton className="h-[700px] md:h-[520px] w-full" aria-hidden />,
});
const CodeShowcase = dynamic(() => import("./code-showcase").then((m) => ({ default: m.CodeShowcase })), {
  ssr: false,
  loading: () => <Skeleton className="h-[800px] md:h-[640px] w-full" aria-hidden />,
});
const Testimonials = dynamic(() => import("./testimonials").then((m) => ({ default: m.Testimonials })), {
  ssr: false,
  loading: () => <Skeleton className="h-[800px] md:h-[460px] w-full" aria-hidden />,
});
const CTASection = dynamic(() => import("./cta-section").then((m) => ({ default: m.CTASection })), {
  ssr: false,
  loading: () => <Skeleton className="h-[700px] md:h-[520px] w-full" aria-hidden />,
});

/* DEMO_CONTENT */
const PREVIEW_ENDPOINT = { method: "POST", path: "/v1/events" } as const;
const PLAYGROUND_PREVIEW = getEndpointData(PREVIEW_ENDPOINT.method, PREVIEW_ENDPOINT.path);
const PREVIEW_ENDPOINTS = [
  { method: "GET", path: "/v1/events" },
  { method: "POST", path: "/v1/events" },
  { method: "POST", path: "/v1/webhooks/:id/test" },
  { method: "GET", path: "/v1/analytics/summary" },
] as const;

function PlaygroundTease() {
  return (
    <section
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      style={{
        paddingTop: "var(--space-section-y)",
        paddingBottom: "var(--space-section-y)",
      }}
    >
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]">
        <div>
          <p className="text-sm font-medium text-[var(--brand-accent)]">API playground</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Test requests before you write the glue code.
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
            Explore endpoints, shape payloads, and inspect mock responses in the same dashboard surface your team will use after signup.
          </p>
          <Link
            href="/dashboard/playground/"
            className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-md bg-[var(--brand-accent)] px-4 text-sm font-medium text-[var(--bg-deep)] transition-colors hover:bg-[var(--brand-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
          >
            Open the playground
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>

        <div className="overflow-hidden rounded-xl border border-[var(--border-primary)] bg-[var(--bg-deep)] shadow-[0_0_44px_var(--brand-glow)]">
          <div className="flex items-center justify-between border-b border-[var(--border-primary)] bg-[var(--bg-surface)] px-4 py-3">
            <div className="flex items-center gap-2">
              <span className={cn("rounded px-2 py-0.5 font-mono text-xs font-bold", METHOD_COLORS[PREVIEW_ENDPOINT.method])}>
                {PREVIEW_ENDPOINT.method}
              </span>
              <code className="text-xs text-[var(--text-secondary)]">{API_ORIGIN}{PREVIEW_ENDPOINT.path}</code>
            </div>
            <span className="hidden rounded-full bg-[var(--status-success)]/10 px-2 py-0.5 text-[10px] font-medium text-[var(--status-success)] sm:inline-flex">
              {PLAYGROUND_PREVIEW.status} / {PLAYGROUND_PREVIEW.latency}
            </span>
          </div>

          <div className="grid min-h-[360px] lg:grid-cols-[220px_1fr_1fr]">
            <div className="border-b border-[var(--border-primary)] bg-[var(--bg-surface)] p-3 lg:border-b-0 lg:border-r">
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">Endpoints</p>
              {PREVIEW_ENDPOINTS.map(({ method, path }) => {
                const active = method === PREVIEW_ENDPOINT.method && path === PREVIEW_ENDPOINT.path;
                return (
                  <div
                    key={`${method}-${path}`}
                    className={cn(
                      "mb-1 flex min-h-9 items-center gap-2 rounded px-2 text-xs",
                      active ? "bg-[var(--brand-accent-muted)] text-[var(--text-primary)]" : "text-[var(--text-tertiary)]",
                    )}
                  >
                    <span className={cn("rounded px-1.5 py-0.5 font-mono text-[10px] font-bold", METHOD_COLORS[method])}>{method}</span>
                    <span className="truncate font-mono">{path}</span>
                  </div>
                );
              })}
            </div>

            <div className="min-w-0 border-b border-[var(--border-primary)] bg-[var(--bg-deep)] lg:border-b-0 lg:border-r">
              <div className="border-b border-[var(--border-primary)] px-4 py-3">
                <p className="text-xs font-medium text-[var(--text-primary)]">Request body</p>
              </div>
              {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scroll container: focusable so the keyboard can scroll it */}
              <pre tabIndex={0} className="max-h-[300px] overflow-auto p-4 font-mono text-xs leading-relaxed text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]">
                <code>{PLAYGROUND_PREVIEW.body}</code>
              </pre>
            </div>

            <div className="min-w-0 bg-[var(--bg-deep)]">
              <div className="border-b border-[var(--border-primary)] px-4 py-3">
                <p className="text-xs font-medium text-[var(--text-primary)]">Response body</p>
              </div>
              {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scroll container: focusable so the keyboard can scroll it */}
              <pre tabIndex={0} className="max-h-[300px] overflow-auto p-4 font-mono text-xs leading-relaxed text-[var(--status-success)]/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]">
                <code>{PLAYGROUND_PREVIEW.response}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function BelowFoldSections() {
  return (
    <>
      <MetricsBar />
      <div className="accent-line" />
      <HowItWorks />
      <ApiFlowSection />
      <FeaturesGrid />
      <div className="accent-line" />
      <SdkLanguages />
      <CodeShowcase />
      <Testimonials />
      <PlaygroundTease />
      <div className="accent-line" />
      <CTASection />
    </>
  );
}
