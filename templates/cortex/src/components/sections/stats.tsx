"use client";

import { useEffect, useRef, useState } from "react";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

// Facts about the sample plans on /pricing/. Change them together.
const STATS = [
  { value: 14, suffix: " days", label: "Pro trial, no card needed" },
  { value: 250_000, suffix: "", label: "API calls a month on Pro" },
  { value: 30, suffix: " days", label: "Trace history on Pro" },
  { value: 1, suffix: " year", label: "Audit log history on Enterprise" },
] as const;

function AnimatedStat({
  value,
  suffix,
  label,
}: {
  value: number;
  suffix: string;
  label: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      ref.current.textContent = formatValue(value) + suffix;
      return;
    }

    const el = ref.current;
    const duration = 1200;
    const start = performance.now();
    let raf: number;

    function tick(now: number) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Number.isInteger(value) ? Math.round(eased * value) : eased * value;
      el.textContent = formatValue(current) + suffix;
      if (progress < 1) raf = requestAnimationFrame(tick);
    }

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, suffix]);

  return (
    <div className="text-center">
      <span
        ref={ref}
        className="block text-[clamp(2rem,4vw,3.5rem)] font-bold tracking-tight text-(--text-primary)"
      >
        {formatValue(value)}
        {suffix}
      </span>
      <p className="text-sm text-(--text-secondary) mt-1">{label}</p>
    </div>
  );
}

function formatValue(n: number): string {
  if (n >= 1_000) return n.toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (Number.isInteger(n)) return String(n);
  return n.toFixed(2);
}

export function Stats() {
  return (
    <section className="cv-auto py-16 lg:py-20 border-y border-(--border-default)">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="fade-up" className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map(({ value, suffix, label }) => (
            <AnimatedStat
              key={label}
              value={value}
              suffix={suffix}
              label={label}
            />
          ))}
        </RevealOnScroll>
      </div>
    </section>
  );
}
