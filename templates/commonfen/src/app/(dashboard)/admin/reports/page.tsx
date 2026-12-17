'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';

// Admin moderation queue. Shows reports filtered by status (pending by
// default) with what was reported, and buttons to remove it, keep it or
// dismiss the report.

type ReportStatus = 'pending' | 'reviewed' | 'dismissed';

interface ReportRow {
  id: string;
  reporterId: string | null;
  targetType: string;
  targetId: string;
  reason: string;
  status: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  content: { text: string; authorName: string; postId: string; removed: boolean } | null;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60_000);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  return `${Math.floor(hr / 24)}d ago`;
}

export default function AdminReportsPage() {
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth } = useAuth();
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<ReportStatus>('pending');
  const [updating, setUpdating] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    if (authLoading || !isAuthenticated) return;
    setLoading(true);
    try {
      const res = await fetchWithAuth(`/api/admin/reports?status=${filter}&limit=50`);
      if (res.status === 403) {
        setError('You need admin access to view this queue.');
        return;
      }
      if (!res.ok) {
        setError('Failed to load reports.');
        return;
      }
      const json = await res.json();
      const data = json.data ?? json;
      setReports((data.reports ?? []) as ReportRow[]);
      setError(null);
    } catch {
      setError('Failed to load reports.');
    } finally {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, fetchWithAuth, filter]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- stable useCallback, auth-gated; filter change intentionally refetches.
    load();
  }, [load]);

  const updateStatus = async (id: string, status: 'reviewed' | 'dismissed' | 'removed') => {
    if (status === 'removed' && !confirm('Remove this from the community? Members will no longer see it.')) return;
    setUpdating((prev) => new Set(prev).add(id));
    try {
      const res = await fetchWithAuth(`/api/admin/reports/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        toast.error('Could not update report');
        return;
      }
      // Removing content closes every report about it, not just this one.
      const target = reports.find((r) => r.id === id)?.targetId;
      setReports((prev) => prev.filter((r) => r.id !== id && (status !== 'removed' || r.targetId !== target)));
      toast.success({ reviewed: 'Marked as reviewed', dismissed: 'Report dismissed', removed: 'Content removed' }[status]);
    } catch {
      toast.error('Network error');
    } finally {
      setUpdating((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl leading-tight tracking-tight text-foreground">Reports</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Read what was reported, then remove it, keep it or dismiss the report.
          Every decision is kept in the audit log.
        </p>
      </div>

      {/* Status filter */}
      <div className="flex gap-2 border-b border-border/50 pb-3 text-sm">
        {(['pending', 'reviewed', 'dismissed'] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            aria-pressed={filter === s}
            className={`rounded-full px-3 py-1 capitalize transition-colors ${
              filter === s
                ? 'bg-accent/20 text-accent'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {error ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{error}</p>
      ) : loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-3xl bg-muted" />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border/60 p-10 text-center">
          <p className="font-display text-lg text-foreground">
            {filter === 'pending' ? 'Nothing to review.' : `Nothing ${filter}.`}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {filter === 'pending'
              ? 'New reports from members appear here.'
              : `No reports have been marked ${filter} yet.`}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {reports.map((r) => {
            const isUpdating = updating.has(r.id);
            const targetLink =
              r.content && !r.content.removed ? `/posts/${r.content.postId}` : null;
            return (
              <li
                key={r.id}
                className="rounded-3xl border border-border/60 bg-card p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                        {r.targetType}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        · {timeAgo(r.createdAt)}
                      </span>
                      {r.status === 'pending' && (
                        <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-medium text-accent">
                          Pending
                        </span>
                      )}
                    </div>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                      <span className="font-semibold">Reason:</span> {r.reason}
                    </p>
                    {r.content && (
                      <blockquote className="mt-3 rounded-2xl bg-muted p-3 text-sm text-foreground">
                        <p className="text-xs font-medium text-muted-foreground">
                          {r.content.authorName} wrote{r.content.removed && ' (now removed)'}:
                        </p>
                        <p className="mt-1 line-clamp-6 whitespace-pre-wrap">{r.content.text}</p>
                      </blockquote>
                    )}
                  </div>
                  {targetLink && (
                    <Link
                      href={targetLink}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      <ExternalLink className="size-3.5" />
                      Open post
                    </Link>
                  )}
                </div>

                {r.status === 'pending' && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-border/40 pt-3">
                    <button
                      type="button"
                      onClick={() => updateStatus(r.id, 'removed')}
                      disabled={isUpdating || !r.content || r.content.removed}
                      className="rounded-full border border-destructive/40 px-3 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
                    >
                      Remove {r.targetType}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateStatus(r.id, 'reviewed')}
                      disabled={isUpdating}
                      className="rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
                    >
                      Keep it and mark reviewed
                    </button>
                    <button
                      type="button"
                      onClick={() => updateStatus(r.id, 'dismissed')}
                      disabled={isUpdating}
                      className="rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
                    >
                      Dismiss report
                    </button>
                  </div>
                )}
                {r.status !== 'pending' && r.reviewedAt && (
                  <p className="mt-3 border-t border-border/40 pt-3 text-xs text-muted-foreground">
                    {r.status === 'reviewed' ? 'Reviewed' : 'Dismissed'}{' '}
                    {timeAgo(r.reviewedAt)}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
