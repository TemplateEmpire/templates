'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'sonner';
import { UserDashboard } from '@/components/dashboard/user-dashboard';
import { AdminDashboard } from '@/components/dashboard/admin-dashboard';

type Period = '7d' | '30d' | '90d';

interface Metric {
  name: string;
  label: string;
  value: number;
  formattedValue: string;
  trend: number;
  trendDirection: 'up' | 'down' | 'flat';
  period: string;
}

interface ChartData {
  labels: string[];
  datasets: { label: string; data: number[] }[];
}

interface ActivityItem {
  id: string;
  action: string;
  description: string;
  entityType: string | null;
  entityId: string | null;
  createdAt: string;
}

interface UserProfile {
  name: string;
  email: string;
  role: string;
}

interface UserSummary {
  plan: { name: string; slug: string };
  subscription: { status: string; currentPeriodEnd: string; cancelledAt: string | null } | null;
  apiKeyCount: number;
  metrics: Metric[];
  chart: ChartData;
  recentActivity: {
    id: string;
    action: string;
    description: string;
    entityType: string | null;
    createdAt: string;
  }[];
}

export default function DashboardPage() {
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth, logout } = useAuth();
  const [period, setPeriod] = useState<Period>('30d');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [summary, setSummary] = useState<UserSummary | null>(null);
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [chart, setChart] = useState<ChartData | null>(null);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [activityCursor, setActivityCursor] = useState<string | undefined>();
  const [hasMoreActivity, setHasMoreActivity] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (authLoading || !isAuthenticated) return;

    try {
      setError(null);

      const profileRes = await fetchWithAuth('/api/users/me');
      if (profileRes.status === 401) {
        await logout();
        return;
      }
      if (!profileRes.ok) {
        setError('Failed to load dashboard data');
        return;
      }
      const profile = (await profileRes.json()).data as UserProfile;
      setUserProfile(profile);

      if (profile.role !== 'admin') {
        const summaryRes = await fetchWithAuth(`/api/dashboard/summary?period=${period}`);
        if (summaryRes.status === 401) {
          await logout();
          return;
        }
        if (!summaryRes.ok) {
          setError('Failed to load dashboard data');
          return;
        }
        setSummary((await summaryRes.json()).data as UserSummary);
        return;
      }

      const [metricsRes, chartRes, activityRes] = await Promise.all([
        fetchWithAuth(`/api/dashboard/metrics?period=${period}`),
        fetchWithAuth(`/api/dashboard/chart?period=${period}`),
        fetchWithAuth('/api/dashboard/activity?limit=8'),
      ]);

      if (metricsRes.status === 401 || chartRes.status === 401) {
        await logout();
        return;
      }

      if (!metricsRes.ok || !chartRes.ok || !activityRes.ok) {
        setError('Failed to load dashboard data');
      } else {
        const d1 = await metricsRes.json();
        setMetrics(d1.data.metrics);
        const d2 = await chartRes.json();
        setChart(d2.data);
        const d3 = await activityRes.json();
        setActivity(d3.data.items);
        setActivityCursor(d3.data.meta.nextCursor ?? undefined);
        setHasMoreActivity(d3.data.meta.hasMore);
      }
    } catch {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, period, fetchWithAuth, logout]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Auth-gated client fetch pattern: effect triggers only after auth resolves; fetchData is a stable useCallback.
    fetchData();
  }, [authLoading, isAuthenticated, fetchData]);

  const loadMoreActivity = async () => {
    if (!activityCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const res = await fetchWithAuth(`/api/dashboard/activity?limit=8&cursor=${activityCursor}`);
      if (res.status === 401) {
        await logout();
        return;
      }
      if (res.ok) {
        const d = await res.json();
        setActivity((prev) => [...prev, ...d.data.items]);
        setActivityCursor(d.data.meta.nextCursor ?? undefined);
        setHasMoreActivity(d.data.meta.hasMore);
      }
    } catch {
      toast.error('Failed to load more activity');
    } finally {
      setLoadingMore(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="flex gap-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 w-40 animate-pulse rounded bg-muted" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (!error && userProfile && userProfile.role !== 'admin') {
    return <UserDashboard summary={summary} period={period} setPeriod={setPeriod} />;
  }

  if (error) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">{error}</p>
        <button
          type="button"
          onClick={fetchData}
          className="mt-4 min-h-10 px-4 text-sm text-primary hover:underline"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <AdminDashboard
      period={period}
      setPeriod={setPeriod}
      metrics={metrics}
      chart={chart}
      activity={activity}
      hasMoreActivity={hasMoreActivity}
      loadingMore={loadingMore}
      onLoadMore={loadMoreActivity}
    />
  );
}
