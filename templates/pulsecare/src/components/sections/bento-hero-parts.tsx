"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { useMotionSafe } from "@/lib/motion";

export function ScreenshotPreview({ src, alt }: { src: string; alt: string }) {
  const [expanded, setExpanded] = useState(false);
  const thumbRef = useRef<HTMLButtonElement>(null);
  const prefersMotion = useMotionSafe();
  const [origin, setOrigin] = useState({ x: 0, y: 0, w: 0, h: 0 });

  const handleExpand = useCallback(() => {
    if (thumbRef.current) {
      const r = thumbRef.current.getBoundingClientRect();
      setOrigin({ x: r.left, y: r.top, w: r.width, h: r.height });
    }
    setExpanded(true);
  }, []);

  const handleClose = useCallback(() => {
    setExpanded(false);
    thumbRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!expanded) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        handleClose();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [expanded, handleClose]);

  return (
    <>
      <button
        ref={thumbRef}
        type="button"
        aria-label={`Expand screenshot preview: ${alt}`}
        className="mt-3 flex-1 min-h-0 w-full appearance-none rounded-lg overflow-hidden border border-border/50 bg-transparent p-0 text-left relative cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        onClick={handleExpand}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- animated screenshot preview with dynamic expand dimensions, next/image not viable here */}
        <img
          src={src}
          alt={alt}
          className="absolute inset-0 w-full h-full object-cover object-top opacity-40 transition-all duration-500 group-hover:opacity-80 group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <span className="text-[10px] font-semibold text-white bg-black/50 backdrop-blur-sm px-2 py-1 rounded-full">Click to expand</span>
        </div>
      </button>

      {expanded && typeof document !== "undefined" && createPortal(
        // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
        <div
          className="fixed inset-0 z-[99999] flex items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          onKeyDown={(e) => { if (e.key === "Escape") handleClose(); }}
          tabIndex={-1}
        >
          {/* Backdrop: mouse close. Keyboard users use Escape above. */}
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            className="absolute inset-0 cursor-pointer bg-background/85 backdrop-blur-sm transition-opacity duration-300"
            style={{ animation: prefersMotion ? "fade-in 0.3s ease-out" : undefined }}
            onClick={handleClose}
          />
          <div
            className="relative z-10 rounded-xl overflow-hidden border border-border shadow-2xl"
            style={{
              width: "min(90vw, 1400px)",
              maxHeight: "85vh",
              animation: prefersMotion ? "screenshot-expand 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards" : undefined,
              "--origin-x": `${origin.x}px`,
              "--origin-y": `${origin.y}px`,
              "--origin-w": `${origin.w}px`,
              "--origin-h": `${origin.h}px`,
            } as CSSProperties}
          >
            <button
              type="button"
              aria-label="Close screenshot preview"
              onClick={handleClose}
              className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-background/80 text-foreground shadow-lg ring-1 ring-border backdrop-blur transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element -- expanded portal overlay requires raw img for custom keyframe animation */}
            <img
              src={src}
              alt={alt}
              className="w-full h-full object-contain"
            />
          </div>
        </div>,
        document.body,
      )}

      <style>{`
        @keyframes screenshot-expand {
          from {
            transform: translate(
              calc(var(--origin-x) - 50vw + var(--origin-w) / 2),
              calc(var(--origin-y) - 50vh + var(--origin-h) / 2)
            ) scale(0.15);
            opacity: 0.5;
            border-radius: 8px;
          }
          to {
            transform: translate(0, 0) scale(1);
            opacity: 1;
            border-radius: 12px;
          }
        }
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </>
  );
}

export function ComplianceBadges() {
  const badges = [
    SITE_CONFIG.compliance.hipaaEnabled ? "HIPAA" : null,
    SITE_CONFIG.compliance.soc2Enabled ? "SOC 2" : null,
    SITE_CONFIG.compliance.hipaaEnabled ? "BAA-ready" : null,
    "Audit logs",
  ].filter(Boolean) as string[];

  return (
    <div className="mt-4 flex flex-wrap gap-1.5">
      {badges.map((badge) => (
        <span
          key={badge}
          className="rounded-full border border-border bg-muted/60 px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
        >
          {badge}
        </span>
      ))}
    </div>
  );
}
