"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const CHARSETS: Record<string, string> = {
  default: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  binary: "01",
  hex: "0123456789ABCDEF",
  symbols: "!@#$%^&*()_+-=[]{}|;:,.<>?",
  katakana: "アイウエオカキクケコサシスセソタチツテト",
};

interface TextScrambleProps {
  children: string;
  charset?: string;
  speed?: number;
  triggerOnView?: boolean;
  className?: string;
}

// Safety timeout — if IntersectionObserver never fires (offscreen, hidden parent,
// detached from viewport) the target text is revealed anyway so it never stays
// invisible forever. Measured in ms.
const REVEAL_TIMEOUT_MS = 3000;

export function TextScramble({ children, charset = "default", speed = 30, triggerOnView = true, className = "" }: TextScrambleProps) {
  const prefersReducedMotion = useReducedMotion();
  // When reduced-motion is on, render children directly — no scramble, no hidden spaces.
  // When triggered-on-view is off, render children immediately (same effect as no-op).
  const shouldAnimate = triggerOnView && !prefersReducedMotion;
  const [display, setDisplay] = useState(shouldAnimate ? "\u00A0".repeat(children.length) : children);
  const [triggered, setTriggered] = useState(!shouldAnimate);
  const ref = useRef<HTMLSpanElement>(null);
  const scrambleCleanupRef = useRef<(() => void) | null>(null);
  const chars = CHARSETS[charset] ?? charset;

  const scramble = useCallback(() => {
    const target = children;
    let frame = 0;
    const total = target.length + 10;
    const id = setInterval(() => {
      setDisplay(
        target
          .split("")
          .map((c, i) => (c === " " ? " " : frame > i + 5 ? c : chars[Math.floor(Math.random() * chars.length)]))
          .join(""),
      );
      if (++frame >= total) {
        setDisplay(target);
        clearInterval(id);
      }
    }, speed);
    return () => clearInterval(id);
  }, [children, chars, speed]);

  useEffect(() => {
    if (!shouldAnimate) {
      scrambleCleanupRef.current?.();
      scrambleCleanupRef.current = null;
      return;
    }
    if (!ref.current) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e && e.isIntersecting && !triggered) {
          setTriggered(true);
          scrambleCleanupRef.current?.();
          scrambleCleanupRef.current = scramble();
        }
      },
      { threshold: 0.5 },
    );
    obs.observe(ref.current);
    // Fallback: if the element never intersects within REVEAL_TIMEOUT_MS, reveal the
    // real text so it's never stranded as non-breaking spaces.
    const timeoutId = window.setTimeout(() => {
      if (!triggered) setDisplay(children);
    }, REVEAL_TIMEOUT_MS);
    return () => {
      obs.disconnect();
      window.clearTimeout(timeoutId);
      scrambleCleanupRef.current?.();
      scrambleCleanupRef.current = null;
    };
  }, [shouldAnimate, triggered, scramble, children]);

  return (
    <span ref={ref} className={`font-mono ${className}`}>
      {shouldAnimate ? display : children}
    </span>
  );
}

export { CHARSETS };
