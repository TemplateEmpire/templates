"use client";

import { useEffect, useRef, useState } from "react";

export function ThreatCounter() {
  const [count, setCount] = useState(2_847_291);
  const [delta, setDelta] = useState(0);
  const deltaTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [prefersReduced, setPrefersReduced] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );

  // Reactively track prefers-reduced-motion changes
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    /* Auto-incrementing numeric display is a form of motion — honour prefers-reduced-motion. */
    if (prefersReduced) {
      return;
    }

    const tick = () => {
      const inc = Math.floor(Math.random() * 12) + 3;
      setCount((c) => c + inc);
      setDelta(inc);
      if (deltaTimeoutRef.current) clearTimeout(deltaTimeoutRef.current);
      deltaTimeoutRef.current = setTimeout(() => setDelta(0), 600);
    };
    let interval = setInterval(tick, 1400);
    const onVis = () => {
      if (document.hidden) { clearInterval(interval); }
      else { interval = setInterval(tick, 1400); }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVis);
      if (deltaTimeoutRef.current) clearTimeout(deltaTimeoutRef.current);
    };
  }, [prefersReduced]);

  return (
    <div className="inline-flex items-center gap-3 rounded-full border border-primary/20 bg-primary/5 px-4 py-2">
      <span className="relative flex h-2 w-2">
        <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
      </span>
      <span className="font-mono text-sm text-foreground">
        <span className="text-primary font-semibold">
          {count.toLocaleString("en-US")}
        </span>{" "}
        threats blocked today
      </span>
      <span className={`w-6 text-right font-mono text-xs text-primary transition-opacity duration-300 ${delta > 0 ? "opacity-100" : "opacity-0"}`}>
        +{delta || 0}
      </span>
      
    </div>
  );
}
