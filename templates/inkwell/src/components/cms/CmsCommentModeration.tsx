'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Loader2, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';

interface ModerationComment {
  id: string;
  postTitle?: string;
  postSlug?: string;
  displayName: string;
  body: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

async function readItems(response: Response): Promise<ModerationComment[]> {
  const payload = (await response.json()) as { data?: { items?: ModerationComment[] } };
  if (!response.ok) throw new Error('Failed to load comments');
  return payload.data?.items ?? [];
}

export function CmsCommentModeration(): React.ReactElement {
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth, logout } = useAuth();
  const logoutRef = useRef(logout);
  const [comments, setComments] = useState<ModerationComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    logoutRef.current = logout;
  }, [logout]);

  const loadComments = useCallback(async () => {
    if (authLoading || !isAuthenticated) return;
    try {
      setError(null);
      const response = await fetchWithAuth('/api/cms/comments?status=pending');
      if (response.status === 401) {
        await logoutRef.current();
        return;
      }
      setComments(await readItems(response));
    } catch {
      setError('Failed to load moderation queue');
    } finally {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, fetchWithAuth]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Auth-gated client fetch pattern; async loader resolves queue state.
    loadComments();
  }, [authLoading, isAuthenticated, loadComments]);

  async function moderate(commentId: string, status: 'approved' | 'rejected'): Promise<void> {
    setSavingId(commentId);
    try {
      setError(null);
      const response = await fetchWithAuth(`/api/cms/comments/${commentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        setError('Failed to update comment');
        return;
      }
      setComments((current) => current.filter((comment) => comment.id !== commentId));
    } finally {
      setSavingId(null);
    }
  }

  async function remove(commentId: string): Promise<void> {
    setSavingId(commentId);
    try {
      setError(null);
      const response = await fetchWithAuth(`/api/cms/comments/${commentId}`, { method: 'DELETE' });
      if (!response.ok) {
        setError('Failed to delete comment');
        return;
      }
      setComments((current) => current.filter((comment) => comment.id !== commentId));
    } finally {
      setSavingId(null);
    }
  }

  if (loading || authLoading) {
    return <div className="h-64 animate-pulse rounded-lg border bg-muted/30" />;
  }

  return (
    <div className="min-w-0 space-y-5">
      <header className="border-b pb-4">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Inkwell CMS</p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">
          Comment moderation
        </h1>
      </header>

      {error && (
        <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {comments.length === 0 ? (
        <div role="status" className="rounded-lg border bg-card p-6 text-sm text-muted-foreground">
          No comments waiting for moderation.
        </div>
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => (
            <article key={comment.id} className="min-w-0 overflow-hidden rounded-lg border bg-card p-4">
              <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold">{comment.displayName}</p>
                  <p className="mt-1 break-words text-xs text-muted-foreground">{comment.postTitle ?? comment.postSlug}</p>
                  <p className="mt-3 break-words text-sm leading-6 text-muted-foreground">{comment.body}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button type="button" size="sm" onClick={() => void moderate(comment.id, 'approved')} disabled={savingId === comment.id}>
                    {savingId === comment.id ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
                    Approve
                  </Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => void moderate(comment.id, 'rejected')} disabled={savingId === comment.id}>
                    <X className="size-4" />
                    Reject
                  </Button>
                  <Button type="button" size="sm" variant="destructive" onClick={() => void remove(comment.id)} disabled={savingId === comment.id}>
                    <Trash2 className="size-4" />
                    Delete
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
