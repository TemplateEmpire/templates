"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { useMotionPreference } from "@/hooks/use-motion-preference";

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

// Safety timeout: if IntersectionObserver never fires (offscreen, hidden parent,
// detached from viewport) the target text is revealed anyway so it never stays
// invisible forever. Measured in ms.
const REVEAL_TIMEOUT_MS = 3000;

export function TextScramble({
  children,
  charset = "default",
  speed = 30,
  triggerOnView = true,
  className = "",
}: TextScrambleProps) {
  const { motionEnabled } = useMotionPreference();
  // When reduced-motion is on, render children directly: no scramble, no hidden spaces.
  // When triggered-on-view is off, render children immediately (same effect as no-op).
  const shouldAnimate = triggerOnView && motionEnabled;
  const [display, setDisplay] = useState(children);
  const triggeredRef = useRef(!shouldAnimate);
  const ref = useRef<HTMLSpanElement>(null);
  const chars = CHARSETS[charset] ?? charset;

  const scramble = useCallback(() => {
    const target = children;
    let frame = 0;
    const total = target.length + 10;
    const id = setInterval(() => {
      setDisplay(
        target.split("").map((c, i) => (c === " " ? " " : frame > i + 5 ? c : chars[Math.floor(Math.random() * chars.length)])).join("")
      );
      if (++frame >= total) { setDisplay(target); clearInterval(id); }
    }, speed);
    return () => clearInterval(id);
  }, [children, chars, speed]);

  useEffect(() => {
    // Intentional: sync `display` with reduced-motion preference if it toggles
    // mid-session. Without this, a previous scramble frame can persist after
    // the user enables reduced-motion.
    if (!shouldAnimate) {
      triggeredRef.current = true;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sync display with current motion mode
      setDisplay(children);
      return;
    }
    triggeredRef.current = false;
    setDisplay(children);
    if (!ref.current) return;
    let cancelScramble: (() => void) | null = null;
    const obs = new IntersectionObserver(([e]) => {
      if (e && e.isIntersecting && !triggeredRef.current) {
        triggeredRef.current = true;
        cancelScramble = scramble();
      }
    }, { threshold: 0.5 });
    obs.observe(ref.current);
    // Fallback: if the element never intersects within REVEAL_TIMEOUT_MS,
    // keep the real text visible.
    const timeoutId = window.setTimeout(() => {
      if (!triggeredRef.current) {
        triggeredRef.current = true;
        setDisplay(children);
      }
    }, REVEAL_TIMEOUT_MS);
    return () => {
      obs.disconnect();
      window.clearTimeout(timeoutId);
      // Kill any in-flight scramble interval so it doesn't fire setDisplay
      // on an unmounted component (memory leak + React warning).
      cancelScramble?.();
      triggeredRef.current = false;
    };
  }, [shouldAnimate, scramble, children]);

  return <span ref={ref} className={`font-mono ${className}`}>{display}</span>;
}

export { CHARSETS };
