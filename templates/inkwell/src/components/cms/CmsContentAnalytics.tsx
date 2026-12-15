'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { BarChart3, Eye, Tags } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

interface CmsAnalytics {
  totalViews: number;
  popularPosts: Array<{ postId: string; title: string; slug: string; viewCount: number }>;
  viewsByDay: Array<{ date: string; views: number }>;
  topCategories: Array<{ categoryId: string | null; name: string; views: number }>;
}

async function readAnalytics(response: Response): Promise<CmsAnalytics> {
  const payload = (await response.json()) as { data?: CmsAnalytics };
  if (!response.ok || !payload.data) throw new Error('Failed to load analytics');
  return payload.data;
}

export function CmsContentAnalytics(): React.ReactElement {
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth, logout } = useAuth();
  const logoutRef = useRef(logout);
  const [analytics, setAnalytics] = useState<CmsAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    logoutRef.current = logout;
  }, [logout]);

  const loadAnalytics = useCallback(async () => {
    if (authLoading || !isAuthenticated) return;
    try {
      setError(null);
      const response = await fetchWithAuth('/api/cms/analytics');
      if (response.status === 401) {
        await logoutRef.current();
        return;
      }
      setAnalytics(await readAnalytics(response));
    } catch {
      setError('Failed to load content analytics');
    } finally {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, fetchWithAuth]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Auth-gated client fetch pattern; async loader resolves analytics state.
    loadAnalytics();
  }, [authLoading, isAuthenticated, loadAnalytics]);

  if (loading || authLoading) {
    return <div className="h-64 animate-pulse rounded-lg border bg-muted/30" />;
  }

  if (error) {
    return <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">{error}</div>;
  }

  const peakViews = Math.max(1, ...(analytics?.viewsByDay.map((day) => day.views) ?? [1]));

  return (
    <div className="space-y-6">
      <header className="border-b pb-4">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Inkwell CMS</p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">
          Content analytics
        </h1>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-card p-4">
          <p className="flex items-center gap-2 text-sm text-muted-foreground"><Eye className="size-4" /> Total views</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums">{analytics?.totalViews.toLocaleString() ?? 0}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="flex items-center gap-2 text-sm text-muted-foreground"><BarChart3 className="size-4" /> Top post</p>
          <p className="mt-2 text-lg font-semibold">{analytics?.popularPosts[0]?.title ?? 'No views yet'}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="flex items-center gap-2 text-sm text-muted-foreground"><Tags className="size-4" /> Top category</p>
          <p className="mt-2 text-lg font-semibold">{analytics?.topCategories[0]?.name ?? 'No categories yet'}</p>
        </div>
      </div>

      <section className="rounded-lg border bg-card p-4" aria-label="Views over time">
        <h2 className="text-sm font-semibold">Views over time</h2>
        <div className="mt-4 flex h-40 items-end gap-2">
          {(analytics?.viewsByDay ?? []).map((day) => (
            <div key={day.date} className="flex flex-1 flex-col items-center gap-2">
              <div
                className="w-full rounded-t bg-primary"
                style={{ height: `${Math.max(8, (day.views / peakViews) * 128)}px` }}
                title={`${day.date}: ${day.views} views`}
              />
              <span className="text-[11px] text-muted-foreground">{day.date.slice(5)}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border bg-card p-4">
          <h2 className="text-sm font-semibold">Popular posts</h2>
          <div className="mt-4 space-y-3">
            {(analytics?.popularPosts ?? []).map((post) => (
              <div key={post.postId} className="flex items-center justify-between gap-4 rounded-md bg-background p-3">
                <span className="text-sm font-medium">{post.title}</span>
                <span className="text-sm tabular-nums text-muted-foreground">{post.viewCount}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <h2 className="text-sm font-semibold">Top categories</h2>
          <div className="mt-4 space-y-3">
            {(analytics?.topCategories ?? []).map((category) => (
              <div key={category.categoryId ?? 'uncategorised'} className="flex items-center justify-between gap-4 rounded-md bg-background p-3">
                <span className="text-sm font-medium">{category.name}</span>
                <span className="text-sm tabular-nums text-muted-foreground">{category.views}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
