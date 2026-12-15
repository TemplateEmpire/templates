"use client";

import Link from "next/link";
import { Terminal, ArrowLeft, LayoutDashboard, BookOpen, MessageSquare } from "lucide-react";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { useCssColorHex } from "@/hooks/tokens";
import { BRAND } from "@/lib/tokens";
import { MotionDiv, MotionH1, MotionP } from "@/lib/motion";

const LINKS = [
  {
    icon: LayoutDashboard,
    label: "Dashboard",
    href: "/dashboard/",
    desc: "Back to your overview",
  },
  {
    icon: BookOpen,
    label: "Docs",
    href: "/docs/",
    desc: "Browse the documentation",
  },
  {
    icon: MessageSquare,
    label: "Blog",
    href: "/blog/",
    desc: "Read the latest posts",
  },
];

function hexToUnitRgb(hex: string): [number, number, number] {
  const match = hex.match(/^#?([0-9a-f]{6})$/i);
  if (!match) return [0.82, 0.36, 0.18];
  const value = match[1];
  if (!value) return [0.82, 0.36, 0.18];
  return [
    Number.parseInt(value.slice(0, 2), 16) / 255,
    Number.parseInt(value.slice(2, 4), 16) / 255,
    Number.parseInt(value.slice(4, 6), 16) / 255,
  ];
}

export default function NotFound() {
  const accent = useCssColorHex("--p-accent-500", BRAND.ember.accent);

  return (
    <main id="main-content" className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--bg-base)] px-6">
      {/* WebGL glow — dark mode */}
      <div className="hidden dark:block absolute inset-0 h-full">
        <AmbientGlow color={hexToUnitRgb(accent)} centre={[0.5, 0.35]} intensity={0.15} />
      </div>
      {/* CSS fallback — light mode */}
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-[400px] w-[400px] -translate-x-1/2 rounded-full bg-[var(--brand-accent)]/5 blur-[100px] dark:hidden" />

      <MotionDiv variants={smoothStagger} initial="hidden" animate="visible" className="relative w-full max-w-lg text-center">
        {/* Mono badge */}
        <MotionDiv variants={smoothFadeUp} className="mb-6 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-primary)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs text-[var(--text-tertiary)]">
            <Terminal className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
            HTTP 404: Not Found
          </span>
        </MotionDiv>

        {/* Big 404 */}
        <MotionP
          variants={smoothFadeUp}
          className="font-mono text-[7rem] font-bold leading-none tracking-tighter text-[var(--brand-accent)]/20 sm:text-[10rem]"
        >
          404
        </MotionP>

        <MotionH1 variants={smoothFadeUp} className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">
          Page not found
        </MotionH1>
        <MotionP variants={smoothFadeUp} className="mt-3 text-sm text-[var(--text-secondary)]">
          The route you&apos;re looking for doesn&apos;t exist or has been moved.
        </MotionP>

        {/* Suggested links */}
        <MotionDiv variants={smoothFadeUp} className="mt-8 grid gap-2 sm:grid-cols-3">
          {LINKS.map(({ icon: Icon, label, href, desc }) => (
            <Link
              key={label}
              href={href}
              className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-4 text-left transition-colors hover:border-[var(--border-strong)]"
            >
              <Icon className="mb-2 h-4 w-4 text-[var(--brand-accent)]" />
              <p className="text-sm font-medium text-[var(--text-primary)]">{label}</p>
              <p className="text-xs text-[var(--text-tertiary)]">{desc}</p>
            </Link>
          ))}
        </MotionDiv>

        <MotionDiv variants={smoothFadeUp} className="mt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to homepage
          </Link>
        </MotionDiv>
      </MotionDiv>
    </main>
  );
}
