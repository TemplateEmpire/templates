import type { Metadata } from "next";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Get started",
  description: "Add your first vehicle to start tracking your fleet.",
};

export default function EmptyPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
      {/* Illustrated truck SVG */}
      <div className="mb-8" aria-hidden="true">
        <svg
          viewBox="0 0 200 140"
          className="w-48 h-auto"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Road */}
          <rect x="0" y="110" width="200" height="30" rx="4" fill="var(--bg-elevated)" />
          <rect x="20" y="123" width="30" height="4" rx="2" fill="var(--bg-overlay)" />
          <rect x="85" y="123" width="30" height="4" rx="2" fill="var(--bg-overlay)" />
          <rect x="150" y="123" width="30" height="4" rx="2" fill="var(--bg-overlay)" />
          {/* Trailer */}
          <rect x="28" y="60" width="100" height="52" rx="6" fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth="1.5" />
          {/* Trailer detail lines */}
          <line x1="60" y1="60" x2="60" y2="112" stroke="var(--border-default)" strokeWidth="1" />
          <line x1="92" y1="60" x2="92" y2="112" stroke="var(--border-default)" strokeWidth="1" />
          {/* Cab */}
          <rect x="128" y="70" width="52" height="42" rx="6" fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth="1.5" />
          {/* Windscreen */}
          <rect x="134" y="74" width="34" height="22" rx="3" fill="var(--bg-glass)" stroke="var(--border-default)" strokeWidth="1" />
          {/* Headlight glow */}
          <circle cx="172" cy="100" r="4" fill="var(--accent)" />
          <circle cx="172" cy="100" r="8" fill="var(--accent-subtle)" />
          {/* Wheels */}
          <circle cx="54" cy="112" r="10" fill="var(--bg-base)" stroke="var(--border-strong)" strokeWidth="2" />
          <circle cx="54" cy="112" r="5" fill="var(--bg-elevated)" />
          <circle cx="100" cy="112" r="10" fill="var(--bg-base)" stroke="var(--border-strong)" strokeWidth="2" />
          <circle cx="100" cy="112" r="5" fill="var(--bg-elevated)" />
          <circle cx="148" cy="112" r="10" fill="var(--bg-base)" stroke="var(--border-strong)" strokeWidth="2" />
          <circle cx="148" cy="112" r="5" fill="var(--bg-elevated)" />
          {/* Routewold logo on cab */}
          <text x="152" y="92" fill="var(--text-secondary)" fontSize="7" fontFamily="monospace" fontWeight="bold">DSP</text>
          {/* Stars/dots decorative */}
          <circle cx="15" cy="30" r="1.5" fill="var(--text-tertiary)" />
          <circle cx="185" cy="20" r="1" fill="var(--text-tertiary)" />
          <circle cx="10" cy="80" r="1" fill="var(--accent-subtle)" />
          <circle cx="190" cy="55" r="1.5" fill="var(--accent-subtle)" />
        </svg>
      </div>

      <h1
        className="font-bold text-[var(--text-primary)] mb-3"
        style={{ fontSize: "var(--fs-2xl)" }}
      >
        Your fleet is empty
      </h1>
      <p className="text-[var(--text-secondary)] max-w-sm mb-8" style={{ fontSize: "var(--fs-base)" }}>
        Add your first vehicle to start tracking routes, managing shipments, and monitoring your fleet in real time.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 items-center">
        <Button asChild variant="default" size="lg" className="gap-2">
          <Link href="/register/">
            <PlusCircle className="size-4" aria-hidden="true" />
            Add your first vehicle
          </Link>
        </Button>
        <Button asChild variant="ghost" size="lg">
          <Link href="/app/">
            ← Back to dashboard
          </Link>
        </Button>
      </div>

      <p className="mt-8 text-xs text-[var(--text-tertiary)]">
        Free up to 5 vehicles · No credit card required
      </p>
    </div>
  );
}
