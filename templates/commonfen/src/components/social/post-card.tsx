'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'sonner';
import {
  Bookmark,
  Flag,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Repeat2,
  Share2,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Avatar } from './avatar';
import type { PostWithAuthor } from './use-feed';

// Renders one post with all interactions. Optimistic updates for like /
// bookmark / repost — the server call runs in the background and rolls back
// on failure. Delete only shows for the author. Comment button routes to
// /posts/[id] (single-post view with thread).

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60_000);
  if (min < 1) return 'now';
  if (min < 60) return `${min}m`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}d`;
  const mo = Math.floor(day / 30);
  if (mo < 12) return `${mo}mo`;
  return `${Math.floor(mo / 12)}y`;
}

const HASHTAG_RE = /(#[\p{L}\p{N}_]+(?:-[\p{L}\p{N}_]+)*)/gu;

function renderContent(content: string): ReactNode {
  const parts = content.split(HASHTAG_RE);
  return parts.map((part, i) => {
    if (part.startsWith('#') && part.length > 1) {
      const tag = part.slice(1);
      return (
        <Link
          key={i}
          href={`/hashtags/${tag.toLowerCase()}`}
          className="font-medium text-accent hover:underline"
        >
          {part}
        </Link>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

interface PostCardProps {
  post: PostWithAuthor;
  viewerId: string | null;
  /** Called with the updated post after an interaction; lets the feed re-render counts. */
  onPatch?: (id: string, patch: Partial<PostWithAuthor>) => void;
  /** Called when the author deletes their post. */
  onDelete?: (id: string) => void;
}

export function PostCard({ post, viewerId, onPatch, onDelete }: PostCardProps) {
  const { fetchWithAuth } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [editVisibility, setEditVisibility] = useState(post.visibility);
  const [editPending, setEditPending] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportPending, setReportPending] = useState(false);
  const isAuthor = viewerId === post.authorId;

  const toggleLike = async () => {
    const next = !post.isLikedByViewer;
    onPatch?.(post.id, {
      isLikedByViewer: next,
      likeCount: post.likeCount + (next ? 1 : -1),
    });
    try {
      const res = await fetchWithAuth(`/api/posts/${post.id}/like`, {
        method: next ? 'POST' : 'DELETE',
      });
      if (!res.ok && res.status !== 409) {
        onPatch?.(post.id, {
          isLikedByViewer: !next,
          likeCount: post.likeCount,
        });
        toast.error('Could not update like');
      }
    } catch {
      onPatch?.(post.id, {
        isLikedByViewer: !next,
        likeCount: post.likeCount,
      });
      toast.error('Could not reach the server');
    }
  };

  const toggleBookmark = async () => {
    const next = !post.isBookmarkedByViewer;
    onPatch?.(post.id, { isBookmarkedByViewer: next });
    try {
      const res = await fetchWithAuth(`/api/posts/${post.id}/bookmark`, {
        method: next ? 'POST' : 'DELETE',
      });
      if (!res.ok && res.status !== 409) {
        onPatch?.(post.id, { isBookmarkedByViewer: !next });
        toast.error('Could not update your bookmarks');
      } else {
        toast.success(next ? 'Bookmarked' : 'Bookmark removed');
      }
    } catch {
      onPatch?.(post.id, { isBookmarkedByViewer: !next });
    }
  };

  const toggleRepost = async () => {
    const next = !post.isRepostedByViewer;
    onPatch?.(post.id, {
      isRepostedByViewer: next,
      repostCount: post.repostCount + (next ? 1 : -1),
    });
    try {
      const res = await fetchWithAuth(`/api/posts/${post.id}/repost`, {
        method: next ? 'POST' : 'DELETE',
      });
      if (!res.ok && res.status !== 409) {
        onPatch?.(post.id, {
          isRepostedByViewer: !next,
          repostCount: post.repostCount,
        });
        toast.error('Could not update repost');
      } else {
        toast.success(next ? 'Reposted' : 'Repost removed');
      }
    } catch {
      onPatch?.(post.id, {
        isRepostedByViewer: !next,
        repostCount: post.repostCount,
      });
      toast.error('Could not reach the server');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this post? This cannot be undone.')) return;
    try {
      const res = await fetchWithAuth(`/api/posts/${post.id}`, { method: 'DELETE' });
      if (!res.ok) {
        toast.error('Could not delete post');
        return;
      }
      onDelete?.(post.id);
      toast.success('Post deleted');
    } catch {
      toast.error('Network error');
    }
  };

  const handleEdit = async () => {
    const nextContent = editContent.trim();
    if (!nextContent) {
      toast.error('Post content cannot be empty');
      return;
    }
    setEditPending(true);
    try {
      const res = await fetchWithAuth(`/api/posts/${post.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: nextContent, visibility: editVisibility }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error?.message ?? 'Could not update post');
        return;
      }
      const json = await res.json();
      const updated = json.data ?? json;
      onPatch?.(post.id, {
        content: updated.content,
        visibility: updated.visibility,
        linkPreview: updated.linkPreview,
        hashtags: updated.hashtags,
        updatedAt: updated.updatedAt,
      });
      setIsEditing(false);
      setMenuOpen(false);
      toast.success('Post updated');
    } catch {
      toast.error('Network error');
    } finally {
      setEditPending(false);
    }
  };

  const handleReport = async () => {
    const reason = reportReason.trim();
    if (!reason) {
      toast.error('Say briefly what is wrong');
      return;
    }
    setReportPending(true);
    try {
      const res = await fetchWithAuth(`/api/posts/${post.id}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error?.message ?? 'Could not report post');
        return;
      }
      setReportOpen(false);
      setReportReason('');
      setMenuOpen(false);
      toast.success('Thank you. An admin will look at this.');
    } catch {
      toast.error('Network error');
    } finally {
      setReportPending(false);
    }
  };

  const copyShareLink = async () => {
    const path = `/posts/${post.id}`;
    const href = typeof window === 'undefined' ? path : `${window.location.origin}${path}`;
    try {
      await navigator.clipboard.writeText(href);
      toast.success('Post link copied');
    } catch {
      toast.error('Could not copy link');
    }
  };

  return (
    <article className="rounded-3xl border border-border/60 bg-card p-5 transition-colors hover:border-border sm:p-6">
      <header className="flex items-start gap-3">
        <Avatar
          id={post.author.id}
          name={post.author.name}
          avatarUrl={post.author.avatarUrl}
          size={40}
          linkTo={`/users/${post.author.id}`}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <Link
              href={`/users/${post.author.id}`}
              className="truncate text-sm font-semibold text-foreground hover:underline"
            >
              {post.author.name}
            </Link>
            <Link
              href={`/posts/${post.id}`}
              className="text-xs text-muted-foreground hover:text-foreground hover:underline"
            >
              · {timeAgo(post.createdAt)}
            </Link>
            {post.visibility === 'followers' && (
              <span
                className="rounded-full bg-forest/15 px-1.5 py-0.5 text-[10px] font-medium text-forest"
                title="Only your followers can see this post"
              >
                Followers
              </span>
            )}
          </div>
        </div>
        {(isAuthor || viewerId !== null) && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Post options"
              aria-expanded={menuOpen}
            >
              <MoreHorizontal className="size-4" />
            </button>
            {menuOpen && (
              <div
                className="absolute right-0 top-8 z-10 w-44 overflow-hidden rounded-2xl border border-border bg-card shadow-lg"
                onMouseLeave={() => setMenuOpen(false)}
              >
                {isAuthor ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setEditContent(post.content);
                        setEditVisibility(post.visibility);
                        setIsEditing(true);
                        setMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-foreground hover:bg-muted"
                    >
                      <Pencil className="size-3.5" />
                      Edit post
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="w-full px-4 py-2 text-left text-sm text-destructive hover:bg-destructive/10"
                    >
                      Delete post
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setReportOpen(true);
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-foreground hover:bg-muted"
                  >
                    <Flag className="size-3.5" />
                    Report post
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </header>

      {isEditing ? (
        <div className="mt-4 rounded-2xl border border-border/60 bg-background p-3">
          <textarea
            value={editContent}
            onChange={(event) => setEditContent(event.target.value)}
            rows={4}
            maxLength={5000}
            className="w-full resize-none bg-transparent text-sm leading-relaxed text-foreground"
            aria-label="Edit post content"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <select
              value={editVisibility}
              onChange={(event) =>
                setEditVisibility(event.target.value === 'followers' ? 'followers' : 'public')
              }
              className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-foreground"
              aria-label="Post visibility"
            >
              <option value="public">Public</option>
              <option value="followers">Followers only</option>
            </select>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="ml-auto rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleEdit}
              disabled={editPending}
              className="rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
            >
              {editPending ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90 sm:text-base">
          {renderContent(post.content)}
        </div>
      )}

      {reportOpen && (
        <div className="mt-4 rounded-2xl border border-border/60 bg-background p-3">
          <label className="text-xs font-medium text-muted-foreground" htmlFor={`report-${post.id}`}>
            What is wrong with this post?
          </label>
          <textarea
            id={`report-${post.id}`}
            value={reportReason}
            onChange={(event) => setReportReason(event.target.value)}
            rows={3}
            maxLength={500}
            className="mt-2 w-full resize-none rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground"
            placeholder="For example spam, harassment or illegal content."
          />
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReportOpen(false)}
              className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleReport}
              disabled={reportPending}
              className="rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
            >
              {reportPending ? 'Reporting...' : 'Send report'}
            </button>
          </div>
        </div>
      )}

      {post.imageUrl && (
        <div className="mt-3 overflow-hidden rounded-2xl border border-border/40">
          <Image
            src={post.imageUrl}
            alt={`Picture posted by ${post.author.name}`}
            width={800}
            height={600}
            unoptimized
            className="h-auto w-full object-cover"
          />
        </div>
      )}

      {post.linkPreview && (
        <a
          href={post.linkPreview.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex gap-3 rounded-2xl border border-border/40 p-3 transition-colors hover:bg-muted/30"
        >
          {post.linkPreview.imageUrl && (
            <Image
              src={post.linkPreview.imageUrl}
              alt=""
              width={80}
              height={80}
              unoptimized
              className="size-16 shrink-0 rounded-xl object-cover"
            />
          )}
          <div className="min-w-0 flex-1">
            {post.linkPreview.title && (
              <p className="truncate text-sm font-medium text-foreground">
                {post.linkPreview.title}
              </p>
            )}
            {post.linkPreview.description && (
              <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                {post.linkPreview.description}
              </p>
            )}
            <p className="mt-1 truncate text-[10px] uppercase tracking-wider text-muted-foreground">
              {(() => {
                try { return new URL(post.linkPreview.url).hostname; }
                catch { return post.linkPreview.url; }
              })()}
            </p>
          </div>
        </a>
      )}

      <footer className="mt-4 flex items-center gap-6 border-t border-border/40 pt-3 text-sm text-muted-foreground">
        <button
          type="button"
          onClick={toggleLike}
          className={`inline-flex items-center gap-1.5 transition-colors hover:text-accent ${
            post.isLikedByViewer ? 'text-accent' : ''
          }`}
          aria-pressed={post.isLikedByViewer}
          aria-label={`Like, ${post.likeCount}`}
        >
          <Heart
            className={`size-4 ${post.isLikedByViewer ? 'fill-accent' : ''}`}
            strokeWidth={1.75}
          />
          <span className="tabular-nums">{post.likeCount}</span>
        </button>

        <Link
          href={`/posts/${post.id}`}
          className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
        >
          <MessageCircle className="size-4" strokeWidth={1.75} />
          <span>Reply</span>
        </Link>

        <button
          type="button"
          onClick={toggleRepost}
          className={`inline-flex items-center gap-1.5 transition-colors hover:text-forest ${
            post.isRepostedByViewer ? 'text-forest' : ''
          }`}
          aria-pressed={post.isRepostedByViewer}
          aria-label={`Repost, ${post.repostCount}`}
        >
          <Repeat2 className="size-4" strokeWidth={1.75} />
          <span className="tabular-nums">{post.repostCount}</span>
        </button>

        <button
          type="button"
          onClick={toggleBookmark}
          className={`ml-auto inline-flex items-center transition-colors hover:text-accent ${
            post.isBookmarkedByViewer ? 'text-accent' : ''
          }`}
          aria-pressed={post.isBookmarkedByViewer}
          aria-label="Bookmark"
        >
          <Bookmark
            className={`size-4 ${post.isBookmarkedByViewer ? 'fill-accent' : ''}`}
            strokeWidth={1.75}
          />
        </button>

        <button
          type="button"
          onClick={copyShareLink}
          className="inline-flex items-center transition-colors hover:text-foreground"
          aria-label="Copy post link"
        >
          <Share2 className="size-4" strokeWidth={1.75} />
        </button>
      </footer>
    </article>
  );
}
