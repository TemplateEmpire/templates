import Link from "next/link";
import { Shield, ArrowLeft, LayoutDashboard, BookOpen, Rss } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { AmbientGlow } from "@/components/ui/ambient-glow";

const LINKS = [
  { icon: LayoutDashboard, label: "Dashboard",  href: "/dashboard/", desc: "Return to your SOC overview" },
  { icon: BookOpen,        label: "Docs",        href: "/docs/",      desc: "Browse the documentation"   },
  { icon: Rss,             label: "Blog",        href: "/blog/",      desc: "Latest threat intelligence" },
];

/**
 * Entry animations on this page are pure CSS (see `.animate-fade-up` in
 * globals.css). The previous `motion.*` + variants stagger was a
 * declarative one-shot reveal — exactly the case where Motion's runtime
 * provides no value. Canonical rule: Motion only when an animation
 * responds to runtime state; CSS @keyframes for everything else.
 */
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="relative flex min-h-[calc(100dvh-4rem)] items-center justify-center overflow-hidden bg-background px-6">
        {/* Red glow — WebGL (dark) / CSS fallback (light) */}
        <div className="pointer-events-none hidden dark:block absolute inset-0 h-full w-full">
          <AmbientGlow color={[0.45, 0.06, 0.04]} centre={[0.5, 0.35]} radius={0.45} intensity={0.15} />
        </div>
        <div className="pointer-events-none dark:hidden absolute left-1/2 top-1/3 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-critical/5 blur-[120px]" />

        <div className="relative w-full max-w-lg text-center">
          {/* Badge */}
          <div className="animate-fade-up mb-6 flex justify-center" style={{ animationDelay: "0ms" }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-critical/20 bg-critical/5 px-3 py-1.5 font-mono text-xs text-critical">
              <Shield className="h-3.5 w-3.5" />
              HTTP 404: Resource Not Found
            </span>
          </div>

          {/* Big 404 */}
          <p
            className="animate-fade-up font-mono text-[7rem] font-bold leading-none tracking-tighter text-critical/15 sm:text-[10rem]"
            style={{ animationDelay: "70ms" }}
          >
            404
          </p>

          <h1
            className="animate-fade-up mt-2 text-2xl font-semibold text-foreground"
            style={{ animationDelay: "140ms" }}
          >
            Page not found
          </h1>
          <p
            className="animate-fade-up mt-3 text-sm text-muted-foreground"
            style={{ animationDelay: "210ms" }}
          >
            This route doesn&apos;t exist or has been moved. No threat detected: just a missing page.
          </p>

          {/* Suggested links */}
          <div
            className="animate-fade-up mt-8 grid gap-2 sm:grid-cols-3"
            style={{ animationDelay: "280ms" }}
          >
            {LINKS.map(({ icon: Icon, label, href, desc }) => (
              <Link
                key={label}
                href={href}
                className="rounded-lg border border-border bg-card p-4 text-left transition-colors hover:border-critical/30 hover:bg-critical/5"
              >
                <Icon className="mb-2 h-4 w-4 text-critical" />
                <p className="text-sm font-medium text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </Link>
            ))}
          </div>

          <div
            className="animate-fade-up mt-6"
            style={{ animationDelay: "350ms" }}
          >
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to homepage
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
