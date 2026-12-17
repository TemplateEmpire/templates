"use client";

import { useRef, useEffect } from "react";
import { motion, useMotionValue, useTransform, animate, useInView } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  title: string;
  value: number;
  unit?: string;
  change: number;
  changeLabel?: string;
  color?: "scope1" | "scope2" | "scope3" | "default";
  icon?: React.ReactNode;
}

const BORDER_COLORS: Record<NonNullable<KpiCardProps["color"]>, string> = {
  scope1: "var(--scope-1)",
  scope2: "var(--scope-2)",
  scope3: "var(--scope-3)",
  default: "var(--border)",
};

export function KpiCard({
  title,
  value,
  unit = "tCO₂e",
  change,
  changeLabel,
  color = "default",
  icon,
}: KpiCardProps) {
  const motionValue = useMotionValue(0);
  const displayValue = useTransform(motionValue, (v) =>
    Math.round(v).toLocaleString("en-US"),
  );
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isInView) return;
    if (shouldReduceMotion) {
      motionValue.set(value);
      return;
    }
    const controls = animate(motionValue, value, { duration: 1.5, ease: "easeOut" });
    return () => controls.stop();
  }, [isInView, value, motionValue, shouldReduceMotion]);

  const isImprovement = change < 0;

  return (
    <div
      ref={ref}
      className="bg-card border border-border rounded-lg hover:border-border/80 transition-colors p-4 relative overflow-hidden group flex flex-col justify-between"
      style={{ borderTop: `2px solid ${BORDER_COLORS[color]}` }}
    >
      {/* Background tracking lines */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(90deg, var(--border) 1px, transparent 1px)', backgroundSize: '20px 100%' }} />
      
      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <p className="text-[10px] uppercase font-mono tracking-widest text-muted-foreground">{title}</p>
          {icon && <span className="text-muted-foreground opacity-50 group-hover:opacity-100 transition-opacity">{icon}</span>}
        </div>
        
        <div className="flex items-baseline gap-1.5 mb-5">
          <motion.span className="text-4xl font-mono font-bold tracking-tight text-foreground tabular-nums">
            {displayValue}
          </motion.span>
          {unit && (
            <span className="text-[10px] text-muted-foreground font-sans uppercase tracking-widest relative -top-1">{unit}</span>
          )}
        </div>
        
        <div
          className={cn(
            "inline-flex items-center gap-1.5 text-[10px] font-mono font-bold px-2 py-1 bg-background/50 border",
            isImprovement
              ? "text-[color:var(--positive-text)] border-[color:var(--positive-text)]/20"
              : "text-[color:var(--negative-text)] border-[color:var(--negative-text)]/20",
          )}
        >
          {isImprovement ? (
            <TrendingDown className="h-3 w-3" />
          ) : (
            <TrendingUp className="h-3 w-3" />
          )}
          <span>{Math.abs(change).toFixed(1)}%</span>
          {changeLabel && (
            <span className="text-muted-foreground font-sans ml-1 uppercase">
              {changeLabel}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
