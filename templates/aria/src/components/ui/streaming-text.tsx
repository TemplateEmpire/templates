"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionPreference } from "@/hooks/use-motion-preference";

interface StreamingTextProps {
  phrases: string[];
  /** Milliseconds per typed character */
  speed?: number;
  /** Milliseconds per deleted character */
  deleteSpeed?: number;
  /** Pause at fully-typed phrase */
  pauseMs?: number;
  disabled?: boolean;
  className?: string;
  cursorClassName?: string;
}

/**
 * rAF-driven typewriter. Cycles through phrases with smooth, jank-free timing.
 * Respects the shared motion preference: renders the first phrase statically
 * when motion is disabled, and toggling mid-session starts or stops the loop
 * without requiring a reload.
 */
export function StreamingText({
  phrases,
  speed = 40,
  deleteSpeed = 25,
  pauseMs = 1400,
  disabled = false,
  className = "",
  cursorClassName = "",
}: StreamingTextProps) {
  const [display, setDisplay] = useState(phrases[0] ?? "");
  const containerRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef(0);
  const { motionEnabled } = useMotionPreference();

  useEffect(() => {
    if (disabled || !motionEnabled) {
      queueMicrotask(() => setDisplay(phrases[0] ?? ""));
      return;
    }

    // Mutable typewriter state. Starts at end of first phrase (already displayed
    // via SSR/useState) so the paragraph is full-size from the first paint.
    // LCP fires at CSS animation complete time (~0.9s) rather than when the
    // typewriter finishes re-typing.
    const firstPhrase = phrases[0] ?? "";
    let phraseIdx = 0;
    let charIdx = firstPhrase.length;
    let deleting = false;
    let pauseUntil = 0;
    let lastStepTime = 0;
    let initialized = false;
    let isIntersecting = true;
    let isDocumentVisible = document.visibilityState !== "hidden";

    const canRun = () => isIntersecting && isDocumentVisible;

    const advanceTypewriter = (now: number) => {
      const phrase = phrases[phraseIdx] ?? "";
      if (!deleting) {
        charIdx += 1;
        setDisplay(phrase.slice(0, charIdx));
        if (charIdx >= phrase.length) pauseUntil = now + pauseMs;
      } else {
        charIdx -= 1;
        setDisplay(phrase.slice(0, charIdx));
        if (charIdx <= 0) {
          deleting = false;
          phraseIdx = (phraseIdx + 1) % phrases.length;
          pauseUntil = now + speed * 2;
        }
      }
    };

    const loop = (now: number) => {
      rafRef.current = 0;
      if (!canRun()) return;
      if (!initialized) {
        initialized = true;
        lastStepTime = now;
        pauseUntil = now + pauseMs;
        start();
        return;
      }
      if (pauseUntil > 0) {
        if (now < pauseUntil) { start(); return; }
        pauseUntil = 0;
        deleting = true;
        lastStepTime = now;
      }
      const interval = deleting ? deleteSpeed : speed;
      if (now - lastStepTime < interval) { start(); return; }
      lastStepTime = now;
      advanceTypewriter(now);
      start();
    };

    function start() {
      if (rafRef.current || !canRun()) return;
      rafRef.current = requestAnimationFrame(loop);
    }

    function stop({ reset = false } = {}) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      if (!reset) return;
      phraseIdx = 0;
      charIdx = firstPhrase.length;
      deleting = false;
      pauseUntil = 0;
      initialized = false;
      setDisplay(firstPhrase);
    }

    function syncLoop() {
      if (canRun()) start();
      else stop();
    }

    const handleVisibilityChange = () => {
      isDocumentVisible = document.visibilityState !== "hidden";
      syncLoop();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    let observer: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window && containerRef.current) {
      isIntersecting = false;
      observer = new IntersectionObserver(([entry]) => {
        isIntersecting = entry?.isIntersecting ?? false;
        syncLoop();
      });
      observer.observe(containerRef.current);
    }

    syncLoop();

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      observer?.disconnect();
      stop();
    };
  }, [phrases, speed, deleteSpeed, pauseMs, disabled, motionEnabled]);

  return (
    <span ref={containerRef} className={className}>
      {disabled || !motionEnabled ? (phrases[0] ?? "") : display}
      <span
        className={`inline-block w-[2px] h-[1em] align-middle ml-0.5 translate-y-[-1px] bg-(--brand-accent) animate-cursor-blink ${cursorClassName}`}
        aria-hidden="true"
      />
    </span>
  );
}
