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

export function TextScramble({
  children,
  charset = "default",
  speed = 30,
  triggerOnView = true,
  className = "",
}: TextScrambleProps) {
  const prefersReducedMotion = useReducedMotion();
  // useReducedMotion() is null until the preference resolves on the client. Only an
  // explicit `false` (no reduced-motion preference) grants permission to animate, so
  // reduced-motion users never see even a first frame of the scramble.
  const canAnimate = prefersReducedMotion === false;
  // Render the real text in SSR / before the preference resolves / under reduced
  // motion — never blank placeholders (LCP- and no-JS-safe). The scramble overwrites
  // `display` only while it is actually running.
  const [display, setDisplay] = useState(children);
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
    // Client-only enhancement, gated on resolved no-reduced-motion (decoupled from
    // triggerOnView). No synchronous setState here — scramble() updates async.
    if (!canAnimate) return;
    if (!triggerOnView) return scramble(); // immediate on mount
    const el = ref.current;
    if (!el) return;
    let cleanup: (() => void) | undefined;
    let done = false;
    const obs = new IntersectionObserver(([e]) => {
      if (e && e.isIntersecting && !done) { done = true; cleanup = scramble(); obs.disconnect(); }
    }, { threshold: 0.5 });
    obs.observe(el);
    return () => { obs.disconnect(); cleanup?.(); };
  }, [canAnimate, triggerOnView, scramble]);

  return <span ref={ref} className={`tabular-nums ${className}`}>{canAnimate ? display : children}</span>;
}

export { CHARSETS };
