"use client";

import { useState, useEffect, useRef } from "react";
import { RefreshCw } from "lucide-react";

function getProcessingLabel(progress: number): string {
  if (progress < 30) return "Uploading document\u2026";
  if (progress < 60) return "Chunking into segments\u2026";
  return "Generating embeddings\u2026";
}

export function RagProcessingBar({ name }: { name: string }) {
  const [progress, setProgress] = useState(42);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    // Delay past the LCP measurement window so continuous repaints
    // don't extend the LCP candidate timeline.
    const delay = setTimeout(() => {
      intervalRef.current = setInterval(() => {
        setProgress((p) => {
          if (p >= 85) {
            if (intervalRef.current) {
              clearInterval(intervalRef.current);
              intervalRef.current = null;
            }
            return p;
          }
          const next = Math.min(85, p + Math.random() * 6 + 2);
          if (next >= 85 && intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
          return next;
        });
      }, 600);
    }, 4000);
    return () => {
      clearTimeout(delay);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div
      className="flex items-center gap-4 rounded-xl border border-severity-warning/10 bg-severity-warning/5 p-4"
      role="progressbar"
      aria-label={`${name} processing progress`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
    >
      <RefreshCw className="h-4 w-4 shrink-0 animate-spin text-severity-warning" />
      <div className="flex-1">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-sm font-medium text-(--text-primary)">{name}</span>
          <span className="text-xs tabular-nums text-severity-warning">{Math.round(progress)}%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-(--glass-10)">
          <div
            className="relative h-full rounded-full bg-severity-warning transition-transform duration-500 ease-out"
            style={{ transform: `scaleX(${progress / 100})`, transformOrigin: "left" }}
          >
            <span className="animate-shimmer absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-white/30 to-transparent" />
          </div>
        </div>
        <p className="mt-1 text-xs text-(--text-tertiary)" aria-live="polite">
          {getProcessingLabel(progress)}
        </p>
      </div>
    </div>
  );
}
