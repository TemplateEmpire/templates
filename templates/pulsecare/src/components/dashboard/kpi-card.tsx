/* Server-compatible — no hooks, no `"use client"`. Was a Client Component
   only to host a `motion.div` hover animation; that hover is now driven by
   CSS `:hover` transforms (transition-transform + hover:scale + hover:-translate-y),
   so the card renders as a pure Server Component. */
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

type KpiColor = 'teal' | 'red' | 'purple' | 'blue' | 'amber';

export interface KpiCardProps {
  title: string;
  value: string | number;
  unit?: string;
  trend?: number;
  trendLabel?: string;
  icon: React.ReactNode;
  color?: KpiColor;
}

const COLOR_MAP: Record<KpiColor, { bg: string; text: string; badge: string }> = {
  teal:   { bg: 'bg-primary/10',                            text: 'text-primary',                       badge: 'bg-primary/10 text-primary' },
  red:    { bg: 'bg-[color:var(--vital-hr)]/10',            text: 'text-[color:var(--vital-hr)]',       badge: 'bg-[color:var(--vital-hr)]/10 text-[color:var(--vital-hr)]' },
  purple: { bg: 'bg-[color:var(--vital-bp)]/10',            text: 'text-[color:var(--vital-bp)]',       badge: 'bg-[color:var(--vital-bp)]/10 text-[color:var(--vital-bp)]' },
  blue:   { bg: 'bg-[color:var(--vital-spo2)]/10',          text: 'text-[color:var(--vital-spo2)]',     badge: 'bg-[color:var(--vital-spo2)]/10 text-[color:var(--vital-spo2)]' },
  amber:  { bg: 'bg-[color:var(--vital-weight)]/10',        text: 'text-[color:var(--vital-weight)]',   badge: 'bg-[color:var(--vital-weight)]/10 text-[color:var(--vital-weight)]' },
};

export function KpiCard({ title, value, unit, trend, trendLabel, icon, color = 'teal' }: KpiCardProps) {
  const c = COLOR_MAP[color];

  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm transition-transform duration-150 ease-out motion-safe:hover:-translate-y-0.5 motion-safe:hover:scale-[1.01]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-muted-foreground truncate">{title}</p>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-2xl font-bold text-foreground num">{value}</span>
            {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
          </div>
          {trend !== undefined && (
            <div
              className={cn(
                'inline-flex items-center gap-1 mt-2 text-xs font-medium px-2 py-0.5 rounded-full',
                c.badge
              )}
            >
              {trend >= 0
                ? <TrendingUp className="h-3 w-3" aria-hidden="true" />
                : <TrendingDown className="h-3 w-3" aria-hidden="true" />
              }
              <span>
                {trend >= 0 ? '+' : ''}{trend}%{trendLabel ? ` ${trendLabel}` : ''}
              </span>
            </div>
          )}
        </div>
        <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center shrink-0', c.bg)}>
          <span className={cn('flex h-5 w-5 items-center justify-center', c.text)}>
            {icon}
          </span>
        </div>
      </div>
    </div>
  );
}
