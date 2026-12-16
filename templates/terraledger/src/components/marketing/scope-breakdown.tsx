'use client';

import { MotionDiv } from '@/lib/motion';
import { ScopeBarChart } from './scope-bar-chart';

const SCOPES = [
  { label: 'Scope 1', sublabel: 'Direct emissions', pct: 18, color: 'var(--scope-1)' },
  { label: 'Scope 2', sublabel: 'Electricity & heat', pct: 12, color: 'var(--scope-2)' },
  { label: 'Scope 3', sublabel: 'Supply chain', pct: 70, color: 'var(--scope-3)' },
] as const;

export function ScopeBreakdown() {
  return (
    <section className="section-green" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left column — headline + scope descriptions */}
          <div className="lg:col-span-5">
            <MotionDiv
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="font-display text-3xl font-bold sm:text-4xl">
                Every tonne of carbon,{' '}
                <span className="text-primary">accounted for</span>
              </h2>
              <p className="mt-4 text-muted-foreground">
                See exactly where your emissions come from, across all three scopes.
              </p>
            </MotionDiv>

            <div className="mt-8 flex flex-col gap-4">
              {SCOPES.map(({ label, sublabel, pct, color }, i) => (
                <MotionDiv
                  key={label}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.1 + 0.2 }}
                  className="flex items-start gap-4 rounded-xl bg-card p-4 border-l-4"
                  style={{ borderLeftColor: color }}
                >
                  <div className="h-3 w-3 mt-1.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                  <div className="flex-1">
                    <div className="flex items-baseline justify-between">
                      <span className="font-display text-sm font-bold">{label}</span>
                      <span className="font-mono text-lg font-bold" style={{ color }}>{pct}%</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{sublabel}</p>
                  </div>
                </MotionDiv>
              ))}
            </div>
          </div>

          {/* Right column — vertical bar chart */}
          <div className="lg:col-span-7">
            <ScopeBarChart scopes={SCOPES} />
          </div>
        </div>
      </div>
    </section>
  );
}
