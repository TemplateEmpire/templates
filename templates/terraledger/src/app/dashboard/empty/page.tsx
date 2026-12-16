"use client";

import Link from "next/link";
import { motion } from "motion/react";

import { Button } from "@/components/ui/button";

function LeafIllustration() {
  return (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" aria-hidden="true">
      {/* Outer leaf */}
      <path
        d="M60 10 C20 20, 10 55, 25 85 C35 105, 55 115, 60 110 C65 115, 85 105, 95 85 C110 55, 100 20, 60 10Z"
        fill="var(--scope-1)"
        opacity="0.15"
      />
      <path
        d="M60 10 C20 20, 10 55, 25 85 C35 105, 55 115, 60 110 C65 115, 85 105, 95 85 C110 55, 100 20, 60 10Z"
        stroke="var(--scope-1)"
        strokeWidth="2"
        fill="none"
        opacity="0.5"
      />
      {/* Central vein */}
      <path d="M60 18 Q58 60 60 108" stroke="var(--scope-1)" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      {/* Side veins */}
      <path d="M60 40 Q42 45 30 55" stroke="var(--scope-1)" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
      <path d="M60 40 Q78 45 90 55" stroke="var(--scope-1)" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
      <path d="M60 60 Q44 63 34 70" stroke="var(--scope-1)" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
      <path d="M60 60 Q76 63 86 70" stroke="var(--scope-1)" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
      <path d="M60 78 Q48 79 40 84" stroke="var(--scope-1)" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
      <path d="M60 78 Q72 79 80 84" stroke="var(--scope-1)" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
      {/* Inner highlight */}
      <path
        d="M60 18 C35 28, 22 52, 30 76"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.3"
        fill="none"
      />
    </svg>
  );
}

export default function EmptyPage() {
  return (
    <>
      <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
        <div className="flex flex-col items-center gap-6 max-w-sm text-center">
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-[color:var(--scope-1)]/10 blur-2xl scale-150" />
              <LeafIllustration />
            </div>
          </motion.div>

          <div
            className="animate-fade-up space-y-2"
            style={{ animationDelay: '200ms' }}
          >
            <h2 className="text-2xl font-bold text-foreground">No data yet</h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Start your first carbon audit to see emissions data here. Use the Scope Calculator to
              estimate your footprint or upload existing data.
            </p>
          </div>

          <div
            className="animate-fade-up flex flex-col gap-2 w-full"
            style={{ animationDelay: '350ms' }}
          >
            <Button asChild className="w-full gap-2">
              <Link href="/dashboard/calculator/">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="4" y="2" width="16" height="20" rx="2" />
                  <line x1="8" y1="7" x2="16" y2="7" />
                  <line x1="8" y1="11" x2="10" y2="11" />
                  <line x1="12" y1="11" x2="14" y2="11" />
                  <line x1="16" y1="11" x2="16" y2="11" />
                  <line x1="8" y1="15" x2="10" y2="15" />
                  <line x1="12" y1="15" x2="14" y2="15" />
                  <line x1="16" y1="15" x2="16" y2="15" />
                </svg>
                Run Scope Calculator
              </Link>
            </Button>
            <Button variant="ghost" className="w-full text-muted-foreground">
              Upload data manually
            </Button>
          </div>

          <p
            className="animate-fade-in text-xs text-muted-foreground"
            style={{ animationDelay: '500ms' }}
          >
            Your data is encrypted at rest and never shared with third parties.
          </p>
        </div>
      </div>
    </>
  );
}
