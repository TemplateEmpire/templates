"use client";

import { useEffect, useRef, useState } from "react";

interface StreamingTextProps {
  phrases: string[];
  /** Milliseconds per typed character */
  speed?: number;
  /** Milliseconds per deleted character */
  deleteSpeed?: number;
  /** Pause at fully-typed phrase */
  pauseMs?: number;
  className?: string;
  cursorClassName?: string;
}

/**
 * rAF-driven typewriter. Cycles through phrases with smooth, jank-free timing.
 * Respects prefers-reduced-motion (shows first phrase statically).
 */
export function StreamingText({
  phrases,
  speed = 40,
  deleteSpeed = 25,
  pauseMs = 1400,
  className = "",
  cursorClassName = "",
}: StreamingTextProps) {
  const [display, setDisplay] = useState(phrases[0] ?? "");
  const rafRef = useRef(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    // Start at end of first phrase (already displayed via SSR/useState) so the
    // paragraph is full-size from the first paint — LCP fires at CSS animation
    // complete time (~0.9s) rather than when the typewriter finishes re-typing.
    const firstPhrase = phrases[0] ?? "";
    let phraseIdx = 0;
    let charIdx = firstPhrase.length;
    let deleting = false;
    let pauseUntil = 0;
    let lastStepTime = 0;
    let initialized = false;

    /** Advance the typewriter by one character (type or delete). */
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

    const scheduleNext = () => { rafRef.current = requestAnimationFrame(loop); };

    const loop = (now: number) => {
      // On first frame: record time and start pause to show first phrase
      if (!initialized) {
        initialized = true;
        lastStepTime = now;
        pauseUntil = now + pauseMs;
        scheduleNext();
        return;
      }

      // Pause state
      if (pauseUntil > 0) {
        if (now < pauseUntil) { scheduleNext(); return; }
        pauseUntil = 0;
        deleting = true;
        lastStepTime = now;
      }

      const interval = deleting ? deleteSpeed : speed;
      if (now - lastStepTime < interval) { scheduleNext(); return; }
      lastStepTime = now;

      advanceTypewriter(now);
      scheduleNext();
    };

    rafRef.current = requestAnimationFrame(loop);

    // Blink cursor — CSS animation handles the blink to avoid JS re-renders every 530ms
    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, [phrases, speed, deleteSpeed, pauseMs]);

  return (
    <span className={className}>
      {display}
      <span
        className={`inline-block w-[2px] h-[1em] align-middle ml-0.5 translate-y-[-1px] bg-(--brand-accent) animate-cursor-blink ${cursorClassName}`}
        aria-hidden="true"
      />
    </span>
  );
}
