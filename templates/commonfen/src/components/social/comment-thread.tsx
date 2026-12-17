'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';
import { Avatar } from './avatar';
import type { Author } from './use-feed';

// Threaded comments for a single post. MVP depth: 2 levels — top-level
// comments and one layer of replies. Deeper replies are flattened to the
// reply layer (parent stays visible). Matches the depth most social apps
// use (Twitter, LinkedIn) and keeps the UI clear without infinite indent.

interface CommentSummary {
  id: string;
  postId: string;
  authorId: string;
  parentId: string | null;
  content: string | null;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
}

interface CommentWithAuthor extends CommentSummary {
  author: Author;
}

interface CommentNode extends CommentWithAuthor {
  children: CommentNode[];
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60_000);
  if (min < 1) return 'now';
  if (min < 60) return `${min}m`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h`;
  const day = Math.floor(hr / 24);
  return `${day}d`;
}

function buildTree(comments: CommentWithAuthor[]): CommentNode[] {
  // Map id → node; then stitch children arrays. Orphans (parent missing /
  // deleted) are promoted to the top level so replies remain reachable.
  const byId = new Map<string, CommentNode>();
  comments.forEach((c) => byId.set(c.id, { ...c, children: [] }));

  const top: CommentNode[] = [];
  comments.forEach((c) => {
    const node = byId.get(c.id)!;
    if (c.parentId && byId.has(c.parentId)) {
      byId.get(c.parentId)!.children.push(node);
    } else {
      top.push(node);
    }
  });
  return top;
}

interface CommentComposerProps {
  viewer: Author;
  placeholder: string;
  submitLabel: string;
  autoFocus?: boolean;
  onSubmit: (content: string) => Promise<boolean>;
  onCancel?: () => void;
}

function CommentComposer({
  viewer,
  placeholder,
  submitLabel,
  autoFocus,
  onSubmit,
  onCancel,
}: CommentComposerProps) {
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);

  const submit = async () => {
    if (!content.trim() || submitting) return;
    setSubmitting(true);
    const ok = await onSubmit(content.trim());
    if (ok) setContent('');
    setSubmitting(false);
  };

  return (
    <div className="flex gap-3">
      <Avatar id={viewer.id} name={viewer.name} avatarUrl={viewer.avatarUrl} size={32} />
      <div className="min-w-0 flex-1">
        <textarea
          ref={ref}
          rows={2}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
              e.preventDefault();
              void submit();
            }
          }}
          placeholder={placeholder}
          maxLength={5000}
          className="w-full resize-none rounded-2xl border border-border/60 bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-accent"
        />
        <div className="mt-2 flex items-center justify-end gap-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={submit}
            disabled={!content.trim() || submitting}
            className="rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? 'Posting…' : submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

interface CommentItemProps {
  node: CommentNode;
  viewer: Author;
  viewerId: string;
  onReply: (parentId: string, content: string) => Promise<boolean>;
  onDelete: (id: string) => Promise<void>;
  nested?: boolean;
}

function CommentItem({ node, viewer, viewerId, onReply, onDelete, nested }: CommentItemProps) {
  const [replying, setReplying] = useState(false);
  const isAuthor = node.authorId === viewerId;

  return (
    <div className={nested ? 'ml-10 border-l border-border/40 pl-5' : ''}>
      <div className="flex gap-3">
        <Avatar
          id={node.author.id}
          name={node.author.name}
          avatarUrl={node.author.avatarUrl}
          size={32}
          linkTo={`/users/${node.author.id}`}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <Link
              href={`/users/${node.author.id}`}
              className="text-sm font-medium text-foreground hover:underline"
            >
              {node.author.name}
            </Link>
            <span className="text-xs text-muted-foreground">· {timeAgo(node.createdAt)}</span>
          </div>
          {node.deleted ? (
            <p className="mt-1 text-sm italic text-muted-foreground">[comment removed]</p>
          ) : (
            <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
              {node.content}
            </p>
          )}
          {!node.deleted && (
            <div className="mt-1.5 flex gap-4 text-xs">
              <button
                type="button"
                onClick={() => setReplying((r) => !r)}
                className="text-muted-foreground transition-colors hover:text-accent"
              >
                {replying ? 'Cancel' : 'Reply'}
              </button>
              {isAuthor && (
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('Delete this comment?')) void onDelete(node.id);
                  }}
                  className="text-muted-foreground transition-colors hover:text-destructive"
                >
                  Delete
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {replying && (
        <div className="mt-3">
          <CommentComposer
            viewer={viewer}
            placeholder={`Reply to ${node.author.name}…`}
            submitLabel="Reply"
            autoFocus
            onCancel={() => setReplying(false)}
            onSubmit={async (content) => {
              const ok = await onReply(node.id, content);
              if (ok) setReplying(false);
              return ok;
            }}
          />
        </div>
      )}

      {node.children.length > 0 && (
        <div className="mt-4 space-y-4">
          {node.children.map((child) => (
            <CommentItem
              key={child.id}
              node={child}
              viewer={viewer}
              viewerId={viewerId}
              onReply={onReply}
              onDelete={onDelete}
              nested
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface CommentThreadProps {
  postId: string;
  viewer: Author;
  viewerId: string;
}

export function CommentThread({ postId, viewer, viewerId }: CommentThreadProps) {
  const { fetchWithAuth } = useAuth();
  const [comments, setComments] = useState<CommentWithAuthor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const authorsMap = useRef<Map<string, Author>>(new Map());

  const ensureAuthors = useCallback(
    async (ids: string[]) => {
      const missing = ids.filter((id) => !authorsMap.current.has(id));
      if (missing.length === 0) return;
      const results = await Promise.all(
        missing.map(async (id) => {
          try {
            const res = await fetchWithAuth(`/api/users/${id}/profile`);
            if (!res.ok) return null;
            const json = await res.json();
            return (json.data ?? json) as Author;
          } catch {
            return null;
          }
        }),
      );
      results.forEach((author, i) => {
        if (author) authorsMap.current.set(missing[i]!, author);
      });
    },
    [fetchWithAuth],
  );

  const load = useCallback(async () => {
    try {
      const res = await fetchWithAuth(`/api/posts/${postId}/comments?limit=100`);
      if (!res.ok) {
        setError('Failed to load comments');
        return;
      }
      const json = await res.json();
      const data = json.data ?? json;
      const raw: CommentSummary[] = data.comments ?? [];

      await ensureAuthors([...new Set(raw.map((c) => c.authorId))]);

      const enriched: CommentWithAuthor[] = raw
        .map((c) => {
          const author = authorsMap.current.get(c.authorId);
          return author ? { ...c, author } : null;
        })
        .filter((c): c is CommentWithAuthor => c !== null);

      setComments(enriched);
    } catch {
      setError('Failed to load comments');
    } finally {
      setLoading(false);
    }
  }, [postId, fetchWithAuth, ensureAuthors]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- stable useCallback; setState inside async.
    load();
  }, [load]);

  const postTopLevel = async (content: string): Promise<boolean> => {
    try {
      const res = await fetchWithAuth(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error?.message ?? 'Could not post comment');
        return false;
      }
      const json = await res.json();
      const created = (json.data ?? json) as CommentSummary;
      setComments((prev) => [...prev, { ...created, author: viewer }]);
      return true;
    } catch {
      toast.error('Network error');
      return false;
    }
  };

  const postReply = async (parentId: string, content: string): Promise<boolean> => {
    try {
      const res = await fetchWithAuth(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, parentId }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error?.message ?? 'Could not post reply');
        return false;
      }
      const json = await res.json();
      const created = (json.data ?? json) as CommentSummary;
      setComments((prev) => [...prev, { ...created, author: viewer }]);
      return true;
    } catch {
      toast.error('Network error');
      return false;
    }
  };

  const deleteComment = async (id: string) => {
    try {
      const res = await fetchWithAuth(`/api/comments/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        toast.error('Could not delete comment');
        return;
      }
      setComments((prev) =>
        prev.map((c) => (c.id === id ? { ...c, deleted: true, content: null } : c)),
      );
    } catch {
      toast.error('Network error');
    }
  };

  const tree = buildTree(comments);

  return (
    <div className="space-y-6">
      <CommentComposer
        viewer={viewer}
        placeholder="Add to the thread…"
        submitLabel="Post"
        onSubmit={postTopLevel}
      />

      {loading ? (
        <p className="py-4 text-center text-sm text-muted-foreground">Loading comments…</p>
      ) : error ? (
        <p className="py-4 text-center text-sm text-muted-foreground">{error}</p>
      ) : tree.length === 0 ? (
        <p className="py-4 text-center text-sm text-muted-foreground">
          No replies yet. Be the first to say something.
        </p>
      ) : (
        <div className="space-y-6 border-t border-border/40 pt-6">
          {tree.map((node) => (
            <CommentItem
              key={node.id}
              node={node}
              viewer={viewer}
              viewerId={viewerId}
              onReply={postReply}
              onDelete={deleteComment}
            />
          ))}
        </div>
      )}
    </div>
  );
}
