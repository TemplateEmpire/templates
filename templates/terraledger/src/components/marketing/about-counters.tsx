'use client';

/* DEMO_CONTENT — This file contains fictional placeholder metrics.
   Replace all numeric values and labels before production use. */

import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { useReducedMotion } from '@/lib/use-reduced-motion';

interface Counter {
  id: string;
  label: string;
  numeric: number;
  suffix: string;
  decimals: number;
  mono: boolean;
}

// CUSTOMISE: Replace with real data before launch. Defaults are deliberately
// modest to avoid shipping nation-scale fabricated figures unedited.
const COUNTERS: Counter[] = [
  { id: 'tracked',   label: 'tCO₂e tracked',  numeric: 240, suffix: 'K+', decimals: 0, mono: true  },
  { id: 'companies', label: 'companies',       numeric: 48,  suffix: '+',  decimals: 0, mono: false },
  { id: 'countries', label: 'countries',       numeric: 190, suffix: '+',  decimals: 0, mono: false },
  { id: 'reduced',   label: 'tCO₂e reduced',  numeric: 30,  suffix: 'K+', decimals: 0, mono: true  },
];

function CountUp({
  numeric,
  suffix,
  decimals,
  mono,
  started,
  reduced,
}: Omit<Counter, 'id' | 'label'> & { started: boolean; reduced: boolean }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    // When reduced motion is active, skip animation — value is read from props
    if (!started || reduced) return;
    const duration = 2000;
    const startTime = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(numeric * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(numeric);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [started, numeric, reduced]);

  // Reduced motion: show final value immediately without animation
  const value = reduced && started ? numeric : display;
  const formatted =
    decimals > 0 ? value.toFixed(decimals) : Math.floor(value).toString();

  return (
    <span className={mono ? 'font-mono' : undefined}>
      {formatted}{suffix}
    </span>
  );
}

export function AboutCounters() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const shouldReduceMotion = useReducedMotion();
  const reduced = shouldReduceMotion === true;

  return (
    <section ref={ref} className="bg-primary" style={{ paddingTop: 'clamp(3rem, 6vh, 4rem)', paddingBottom: 'clamp(3rem, 6vh, 4rem)' }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {COUNTERS.map((c, idx) => (
            <motion.div
              key={c.id}
              initial={reduced ? false : { opacity: 0, y: 20 }}
              animate={reduced ? undefined : inView ? { opacity: 1, y: 0 } : {}}
              transition={reduced ? { duration: 0 } : { duration: 0.5, delay: idx * 0.1 }}
              className="space-y-1"
            >
              <p className="text-3xl sm:text-4xl font-bold text-primary-foreground">
                <CountUp
                  numeric={c.numeric}
                  suffix={c.suffix}
                  decimals={c.decimals}
                  mono={c.mono}
                  started={inView}
                  reduced={reduced}
                />
              </p>
              {/* Drop /70 opacity — white-at-70% on primary ≈3.2:1, fails WCAG 1.4.3 */}
              <p className="text-sm text-primary-foreground">{c.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
