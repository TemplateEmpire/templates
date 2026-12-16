import Link from "next/link";
import { Leaf, ArrowLeft, LayoutDashboard, BookOpen, Rss } from "lucide-react";
import { SiteHeader } from "@/components/marketing/site-header";
import { AmbientGlow } from "@/components/ui/ambient-glow";

const LINKS = [
  { icon: LayoutDashboard, label: "Dashboard",  href: "/dashboard/",  desc: "Return to your carbon overview"    },
  { icon: BookOpen,         label: "Docs",       href: "/docs/",       desc: "Explore the documentation"        },
  { icon: Rss,              label: "Blog",       href: "/blog/",       desc: "Latest sustainability insights"   },
];

const ORB_CENTRE = [0.5, 0.5] as [number, number];
const BRAND_GLOW = [0.08, 0.54, 0.50] as [number, number, number];

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-background px-6">
        {/* WebGL ambient glow — shader-based with built-in blue-noise dithering,
            which kills the banding visible on large CSS gaussian blurs. The
            renderer guards against shader compile failures and lost contexts by
            skipping render; if WebGL is unavailable the canvas stays empty (no
            cascade inside this error boundary). Light mode falls back to a soft
            tinted CSS wash. */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div aria-hidden="true" className="h-full [html.light_&]:hidden">
            <AmbientGlow
              color={BRAND_GLOW}
              centre={ORB_CENTRE}
              radius={0.5}
              intensity={0.18}
            />
          </div>
          <div aria-hidden="true" className="hidden [html.light_&]:block">
            <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/8 blur-[120px]" />
          </div>
        </div>

        <div className="relative w-full max-w-lg text-center">
          {/* Badge */}
          <div className="animate-fade-up mb-6 flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 font-mono text-xs text-primary">
              <Leaf className="h-3.5 w-3.5" />
              HTTP 404: Page Not Found
            </span>
          </div>

          {/* Big 404 */}
          <p
            className="animate-fade-up font-mono text-[7rem] font-bold leading-none tracking-tighter text-primary/15 sm:text-[10rem]"
            style={{ animationDelay: '80ms' }}
          >
            404
          </p>

          <h1
            className="animate-fade-up mt-2 text-2xl font-semibold text-foreground"
            style={{ animationDelay: '160ms' }}
          >
            Page not found
          </h1>
          <p
            className="animate-fade-up mt-3 text-sm text-muted-foreground"
            style={{ animationDelay: '240ms' }}
          >
            This route doesn&apos;t exist or has been moved. Your carbon data is safe; this is just a missing page.
          </p>

          {/* Suggested links */}
          <div
            className="animate-fade-up mt-8 grid gap-2 sm:grid-cols-3"
            style={{ animationDelay: '320ms' }}
          >
            {LINKS.map(({ icon: Icon, label, href, desc }) => (
              <Link
                key={label}
                href={href}
                className="rounded-lg border border-border bg-card p-4 text-left transition-colors hover:border-primary/30 hover:bg-primary/5"
              >
                <Icon className="mb-2 h-4 w-4 text-primary" />
                <p className="text-sm font-medium text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </Link>
            ))}
          </div>

          <div
            className="animate-fade-up mt-6"
            style={{ animationDelay: '400ms' }}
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
