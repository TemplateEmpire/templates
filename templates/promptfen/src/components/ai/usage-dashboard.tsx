'use client';

import { useEffect, useState } from 'react';
import { BarChart3, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

interface UsageSummary {
  inputTokens: number;
  outputTokens: number;
  costUsdMicros: number;
  requests: number;
  byProvider: Record<string, number>;
  limits: {
    monthlyTokenLimit: number;
    usedTokens: number;
    remainingTokens: number;
    percentUsed: number;
  };
}

const PROVIDER_NAMES: Record<string, string> = {
  demo: 'Sample replies',
  openai: 'OpenAI',
  anthropic: 'Anthropic',
};

export function UsageDashboard() {
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth } = useAuth();
  const [summary, setSummary] = useState<UsageSummary | null>(null);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    void fetchWithAuth('/api/ai/usage')
      .then((res) => res.json())
      .then((payload) => setSummary(payload.data as UsageSummary));
  }, [authLoading, isAuthenticated, fetchWithAuth]);

  if (!summary) {
    return (
      <div className="grid min-h-[50vh] place-items-center rounded-xl border border-border bg-card">
        <Loader2 className="size-6 animate-spin text-accent" role="img" aria-label="Loading usage" />
      </div>
    );
  }

  const limitPercent = summary.limits.percentUsed;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Usage this month</h1>
        <p className="mt-1 text-sm text-muted-foreground">Costs are estimates from each provider&apos;s list price.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-5">
        <UsageCard label="Replies" value={summary.requests.toLocaleString('en-GB')} />
        <UsageCard label="Tokens sent" value={summary.inputTokens.toLocaleString('en-GB')} />
        <UsageCard label="Tokens received" value={summary.outputTokens.toLocaleString('en-GB')} />
        <UsageCard label="Estimated cost" value={`$${(summary.costUsdMicros / 1_000_000).toFixed(4)}`} />
        <UsageCard label="Monthly limit used" value={`${limitPercent}%`} />
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <section className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2">
            <BarChart3 className="size-5 text-accent" />
            <h2 className="font-display text-xl font-semibold">Replies by provider</h2>
          </div>
          <div className="mt-5 space-y-3">
            {Object.entries(summary.byProvider).map(([provider, count]) => (
              <div key={provider}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{PROVIDER_NAMES[provider] ?? provider}</span>
                  <span>{count}</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div className="h-2 rounded-full bg-accent" style={{ width: `${Math.round((count / summary.requests) * 100)}%` }} />
                </div>
              </div>
            ))}
            {Object.keys(summary.byProvider).length === 0 && (
              <p className="text-sm text-muted-foreground">Nothing yet. Usage appears here after your first reply.</p>
            )}
          </div>
        </section>
        <div className="space-y-4">
          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="font-display text-xl font-semibold">Monthly limit</h2>
            <div className="mt-4 h-2 rounded-full bg-muted">
              <div className="h-2 rounded-full bg-accent" style={{ width: `${limitPercent}%` }} />
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              {summary.limits.usedTokens.toLocaleString('en-GB')} used, {summary.limits.remainingTokens.toLocaleString('en-GB')} left of{' '}
              {summary.limits.monthlyTokenLimit.toLocaleString('en-GB')}.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

function UsageCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-2xl font-semibold">{value}</p>
    </div>
  );
}
