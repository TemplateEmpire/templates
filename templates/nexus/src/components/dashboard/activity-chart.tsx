'use client';

/**
 * ActivityChart — 30-day stacked-area chart of audit events by category
 *. Uses recharts (already a dep at v3.7).
 */
import { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart as RechartsArea,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from 'recharts';
import { useAuth } from '@/hooks/use-auth';

type Category = 'user' | 'data' | 'auth' | 'ops' | 'other';

interface TrendBucket {
  date: string;
  byCategory: Record<Category, number>;
  total: number;
}

interface TrendResponse {
  buckets: TrendBucket[];
  activeCategories: Category[];
}

// Colour palette aligned with the vibrant-accent theme. We pull
// CSS custom properties so dark/light mode adapt automatically.
const CATEGORY_COLORS: Record<Category, string> = {
  user: 'var(--chart-1)',
  data: 'var(--chart-2)',
  auth: 'var(--chart-3)',
  ops: 'var(--chart-4)',
  other: 'var(--chart-5)',
};

const CATEGORY_LABEL: Record<Category, string> = {
  user: 'User',
  data: 'Data',
  auth: 'Auth',
  ops: 'Operations',
  other: 'Other',
};

function formatDay(iso: string): string {
  // YYYY-MM-DD → "MMM d"
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

export function ActivityChart({ days = 30 }: { days?: number }) {
  const { fetchWithAuth, isAuthenticated } = useAuth();
  const [data, setData] = useState<TrendResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;

    async function load() {
      try {
        const res = await fetchWithAuth(`/api/admin/dashboard/activity-trend?days=${days}`);
        if (cancelled) return;
        if (!res.ok) {
          setError('Failed to load activity trend');
          return;
        }
        const body = (await res.json()) as { data: TrendResponse };
        setData(body.data);
        setError(null);
      } catch {
        if (!cancelled) setError('Failed to load activity trend');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, fetchWithAuth, days]);

  const flat = useMemo(() => {
    if (!data) return [];
    return data.buckets.map((b) => ({
      date: b.date,
      label: formatDay(b.date),
      ...b.byCategory,
    }));
  }, [data]);

  const allZero = useMemo(
    () => data !== null && data.buckets.every((b) => b.total === 0),
    [data],
  );

  if (loading) {
    return (
      <div
        data-testid="activity-chart-loading"
        className="h-72 animate-pulse rounded-md border border-border bg-muted/20"
      />
    );
  }

  if (error || !data) {
    return (
      <div
        data-testid="activity-chart-error"
        className="flex h-72 items-center justify-center rounded-md border border-border text-sm text-muted-foreground"
      >
        {error ?? 'No activity data.'}
      </div>
    );
  }

  if (allZero) {
    return (
      <div
        data-testid="activity-chart-empty"
        className="flex h-72 items-center justify-center rounded-md border border-border text-sm text-muted-foreground"
      >
        No audit activity in the last {days} days.
      </div>
    );
  }

  // Default to all categories if the server-side activeCategories list is
  // empty (would only happen with non-zero rows that classify outside the
  // five known buckets — shouldn't occur, but guard).
  const series: Category[] = data.activeCategories.length > 0
    ? data.activeCategories
    : (['user', 'data', 'auth', 'ops', 'other'] as Category[]);

  return (
    <div data-testid="activity-chart" className="h-72">
      <ResponsiveContainer
        width="100%"
        height="100%"
        minWidth={1}
        minHeight={1}
        initialDimension={{ width: 1, height: 288 }}
      >
        <RechartsArea data={flat} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--rule, currentColor)"
            strokeOpacity={0.2}
          />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: 'var(--muted-foreground, currentColor)' }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
            minTickGap={32}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'var(--muted-foreground, currentColor)' }}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              background: 'var(--popover)',
              border: '1px solid var(--border)',
              borderRadius: 6,
              fontSize: 12,
            }}
            labelStyle={{ color: 'var(--foreground)' }}
            formatter={(value, name) => [
              typeof value === 'number' ? value : Number(value ?? 0),
              CATEGORY_LABEL[name as Category] ?? String(name),
            ]}
          />
          <Legend
            wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
            formatter={(value) => CATEGORY_LABEL[value as Category] ?? value}
          />
          {series.map((cat) => (
            <Area
              key={cat}
              type="monotone"
              dataKey={cat}
              stackId="1"
              stroke={CATEGORY_COLORS[cat]}
              fill={CATEGORY_COLORS[cat]}
              fillOpacity={0.35}
              strokeWidth={1.5}
            />
          ))}
        </RechartsArea>
      </ResponsiveContainer>
    </div>
  );
}
