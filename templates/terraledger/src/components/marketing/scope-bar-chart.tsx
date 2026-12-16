'use client';

import { MotionDiv } from '@/lib/motion';

interface ScopeData {
  readonly label: string;
  readonly sublabel: string;
  readonly pct: number;
  readonly color: string;
}

interface ScopeBarChartProps {
  scopes: readonly ScopeData[];
}

export function ScopeBarChart({ scopes }: ScopeBarChartProps) {
  const maxPct = Math.max(...scopes.map((s) => s.pct));

  return (
    <MotionDiv
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="rounded-2xl border border-border bg-card p-8 hover:shadow-lg hover:border-primary/20 transition-all duration-300"
    >
      {/* Vertical bars */}
      <div className="flex items-end justify-center gap-8 h-64 mb-6">
        {scopes.map(({ label, pct, color }, i) => {
          const heightPct = (pct / maxPct) * 100;
          return (
            <div key={label} className="flex flex-col items-center gap-3 flex-1 max-w-24">
              <span className="font-mono text-lg font-bold" style={{ color }}>
                {pct}%
              </span>
              <div className="relative w-full h-48 rounded-t-lg overflow-hidden bg-muted">
                <MotionDiv
                  className="absolute bottom-0 left-0 right-0 rounded-t-lg"
                  style={{ backgroundColor: color }}
                  initial={{ height: '0%' }}
                  whileInView={{ height: `${heightPct}%` }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 1.2,
                    ease: [0.25, 0.46, 0.45, 0.94],
                    delay: i * 0.18,
                  }}
                />
              </div>
              <span className="text-xs font-semibold text-center">{label}</span>
            </div>
          );
        })}
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Based on average customer portfolio, industry-adjusted GHG Protocol methodology
      </p>
    </MotionDiv>
  );
}
