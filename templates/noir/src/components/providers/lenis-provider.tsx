"use client";

import { useEffect } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;

    let frame = 0;
    let idleHandle: number | null = null;
    let timeoutHandle: ReturnType<typeof globalThis.setTimeout> | null = null;
    let lenis: { raf: (time: number) => void; destroy: () => void } | null = null;
    let cancelled = false;

    const start = async () => {
      const { default: Lenis } = await import("lenis");

      if (cancelled) {
        return;
      }

      lenis = new Lenis({
        duration: 1.1,
        smoothWheel: true,
        syncTouch: false,
        easing: (value: number) => 1 - Math.pow(1 - value, 4),
      });

      const raf = (time: number) => {
        lenis?.raf(time);
        frame = window.requestAnimationFrame(raf);
      };

      frame = window.requestAnimationFrame(raf);
    };

    if ("requestIdleCallback" in window) {
      idleHandle = window.requestIdleCallback(() => {
        void start();
      });
    } else {
      timeoutHandle = globalThis.setTimeout(() => {
        void start();
      }, 1);
    }

    return () => {
      cancelled = true;
      if (idleHandle !== null && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== null) {
        globalThis.clearTimeout(timeoutHandle);
      }
      window.cancelAnimationFrame(frame);
      lenis?.destroy();
    };
  }, [prefersReduced]);

  return <>{children}</>;
}
