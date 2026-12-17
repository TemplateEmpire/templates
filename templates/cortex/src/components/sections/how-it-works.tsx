"use client";

import { useEffect, useRef, useState } from "react";
import { Shield, Code2, BarChart3, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const STEPS = [
  {
    step: "01",
    Icon: Code2,
    title: "Connect your agents",
    description:
      "Bring any agent runtime: TypeScript, Python or custom. Drop in the Cortex SDK and you're live in under 5 minutes.",
  },
  {
    step: "02",
    Icon: Shield,
    title: "Set governance rules",
    description:
      "Define approval gates, risk classifications, and escalation policies. Every high-stakes action goes through human review.",
  },
  {
    step: "03",
    Icon: BarChart3,
    title: "Monitor in real time",
    description:
      "Watch reasoning traces, token spend, and error rates across your entire fleet. Drill into any agent's decision chain instantly.",
  },
  {
    step: "04",
    Icon: Zap,
    title: "Ship with confidence",
    description:
      "Every run leaves an audit trail and can be replayed, so you can change things without losing track.",
  },
] as const;

function ConnectorLine({ index }: { index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // When reduced-motion is set, render the gradient at rest (no transition).
  const animate = prefersReduced ? { scaleX: 1 } : { scaleX: visible ? 1 : 0 };

  return (
    <div
      ref={ref}
      className="hidden lg:block absolute top-8 left-full w-full h-px overflow-hidden z-0"
      aria-hidden="true"
    >
      <motion.div
        initial={prefersReduced ? false : { scaleX: 0 }}
        animate={animate}
        transition={
          prefersReduced
            ? { duration: 0 }
            : { duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: index * 0.08 }
        }
        style={{ transformOrigin: "left center" }}
        className="h-full w-full bg-gradient-to-r from-(--border-accent) to-transparent"
      />
    </div>
  );
}

export function HowItWorks() {
  return (
    <section className="cv-auto py-[clamp(5rem,8vh,7rem)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="fade-up" className="text-center mb-14">
          <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-(--brand-violet) mb-3">
            How it works
          </p>
          <h2 className="text-[clamp(1.8rem,3.5vw,2.8rem)] font-bold tracking-tight text-(--text-primary)">
            From zero to governed in four steps
          </h2>
        </RevealOnScroll>

        <RevealOnScroll
          variant="fade-up"
          delayMs={100}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {STEPS.map(({ step, Icon, title, description }, i) => (
            <div key={step} className="relative">
              {/* Animated connector line */}
              {i < STEPS.length - 1 && <ConnectorLine index={i} />}
              <div className="panel p-6 h-full relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-xs font-mono font-bold text-(--brand-violet) bg-(--brand-violet-muted) w-8 h-8 rounded-full flex items-center justify-center border border-(--border-accent)">
                    {step}
                  </span>
                  <Icon className="w-5 h-5 text-(--brand-violet)" aria-hidden="true" />
                </div>
                <h3 className="text-sm font-semibold text-(--text-primary) mb-2">{title}</h3>
                <p className="text-sm text-(--text-secondary) leading-relaxed">{description}</p>
              </div>
            </div>
          ))}
        </RevealOnScroll>
      </div>
    </section>
  );
}
