/* DEMO_CONTENT */
/*
 * Playground teaser uses illustrative dashboard copy and a static UI preview.
 * Replace metrics, prompt text, and route copy with verified product behaviour
 * before publishing.
 */
import Link from "next/link";
import { ArrowRight, Terminal, Zap } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

/** Demo mode shows shortcuts into the dashboard without signing in. See .env.example. */
const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

const REQUEST_ROWS = [
  { label: "POST", path: "/v1/generate", status: "200 OK", time: "182ms" },
  { label: "POST", path: "/v1/rewrite", status: "200 OK", time: "241ms" },
  { label: "GET", path: "/v1/usage", status: "200 OK", time: "96ms" },
];

export function PlaygroundTease() {
  return (
    <section className="page-section relative px-6" style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}>
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
        <div className="animate-enter">
          <p className="mb-4 font-mono text-xs uppercase tracking-widest text-(--text-secondary)">
            API playground
          </p>
          <h2 className="mb-5 font-display text-3xl font-normal tracking-tight md:text-4xl">
            Test prompts, inspect payloads, and ship faster.
          </h2>
          <p className="mb-8 max-w-xl text-lg text-(--text-secondary)">
            The dashboard playground lets developers test {SITE_CONFIG.name} model tiers, review token usage, and copy production-ready request examples before wiring the API into their own product.
          </p>
          {IS_DEMO ? (
            <Link
              href="/dashboard/playground/"
              prefetch={false}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-(--brand-accent)/30 bg-(--brand-accent)/10 px-5 text-sm font-medium text-(--brand-accent-text) transition-colors hover:bg-(--brand-accent)/15"
            >
              Open the playground
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <Link
              href="/contact/"
              prefetch={false}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-(--brand-accent)/30 bg-(--brand-accent)/10 px-5 text-sm font-medium text-(--brand-accent-text) transition-colors hover:bg-(--brand-accent)/15"
            >
              Book a playground walkthrough
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        <div className="animate-enter rounded-2xl border border-(--glass-10) bg-(--bg-surface) p-4 shadow-2xl shadow-black/30">
          <div className="mb-4 flex items-center justify-between rounded-xl border border-(--glass-8) bg-(--bg-elevated) px-4 py-3">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-(--text-secondary)" aria-hidden="true" />
              <span className="font-mono text-xs text-(--text-secondary)">playground.request</span>
            </div>
            <span className="rounded-full bg-severity-success/10 px-2 py-0.5 text-xs text-severity-success">ready</span>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1fr_0.8fr]">
            <div className="rounded-xl border border-(--glass-8) bg-(--bg-deep) p-4 font-mono text-xs">
              <p className="mb-3 text-(--text-tertiary)">{"// Generate launch copy"}</p>
              <p><span className="text-(--brand-accent-text)">model</span><span className="text-(--text-secondary)">: &quot;{SITE_CONFIG.name} Pro&quot;</span></p>
              <p><span className="text-(--brand-accent-text)">tone</span><span className="text-(--text-secondary)">: &quot;confident&quot;</span></p>
              <p><span className="text-(--brand-accent-text)">sources</span><span className="text-(--text-secondary)">: [&quot;brand-guide.pdf&quot;]</span></p>
              <div className="mt-4 rounded-lg border border-(--brand-accent)/20 bg-(--brand-accent)/5 p-3 text-(--text-secondary)">
                <Zap className="mb-2 h-4 w-4 text-(--text-secondary)" aria-hidden="true" />
                Streaming response with citations, token estimate, and copy-ready output.
              </div>
            </div>

            <div className="space-y-2">
              {REQUEST_ROWS.map((row) => (
                <div key={row.path} className="rounded-xl border border-(--glass-8) bg-(--glass-5) p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="rounded bg-(--brand-accent)/10 px-2 py-0.5 font-mono text-xs text-(--brand-accent-text)">{row.label}</span>
                    <span className="text-xs text-severity-success">{row.status}</span>
                  </div>
                  <p className="font-mono text-xs text-(--text-secondary)">{row.path}</p>
                  <p className="mt-1 text-xs text-(--text-tertiary)">{row.time}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
