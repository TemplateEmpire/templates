/* Server Component — was "use client" only to host motion-driven entry
   animations. Converted to CSS `animate-fade-up`, `animate-fade-in`, and
   `animate-ekg-draw` utilities. */
import Link from "next/link";
import { HeartPulse, Home, LayoutDashboard } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

/* ── EKG pulse SVG path ──────────────────────────────────────────── */
const EKG_PATH =
  "M 0,50 L 35,50 L 45,50 L 50,35 L 55,65 L 58,10 L 62,60 L 67,46 L 72,50 L 200,50";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Minimal header */}
      <header className="border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 font-bold text-foreground"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary">
              <HeartPulse className="h-4 w-4 text-primary-foreground" aria-hidden="true" />
            </div>
            {SITE_CONFIG.name}
          </Link>
        </div>
      </header>

      {/* ── Main content ────────────────────────────────────────────── */}
      <main id="main-content" className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        {/* 404 number */}
        <div
          className="animate-scale-in mb-2 text-9xl font-bold text-primary sm:text-[10rem]"
          aria-label="Error 404"
        >
          404
        </div>

        {/* EKG animation */}
        <div
          className="animate-fade-in mb-8 w-[220px]"
          style={{ animationDelay: "200ms" }}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 200 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-16 w-full overflow-visible"
            aria-hidden="true"
          >
            <path
              d={EKG_PATH}
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-ekg-draw text-primary"
            />
          </svg>
        </div>

        {/* Text */}
        <div className="animate-fade-up" style={{ animationDelay: "400ms" }}>
          <h1 className="mb-3 text-2xl font-bold text-foreground sm:text-3xl">
            Page not found
          </h1>
          <p className="mb-8 max-w-sm text-muted-foreground">
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
            Let&apos;s get you back on track.
          </p>

          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/dashboard/patient-timeline/"
              className="flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              Go to dashboard
            </Link>
            <Link
              href="/"
              className="flex h-11 items-center justify-center gap-2 rounded-lg border border-border px-6 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Return home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
