'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';
import { Avatar } from '@/components/social/avatar';
import { PostCard } from '@/components/social/post-card';
import { useFeed } from '@/components/social/use-feed';

function parseJwtUserId(token: string | null): string | null {
  if (!token) return null;
  try {
    const payload = JSON.parse(
      atob(token.split('.')[1]?.replace(/-/g, '+').replace(/_/g, '/') ?? ''),
    );
    return typeof payload.userId === 'string' ? payload.userId : null;
  } catch {
    return null;
  }
}

interface PublicProfile {
  id: string;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
  createdAt: string;
  followerCount: number;
  followingCount: number;
  isFollowedByViewer: boolean;
  blockedByViewer: boolean;
}

type Tab = 'posts' | 'reposts' | 'about';

export default function UserProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { isLoading: authLoading, isAuthenticated, accessToken, fetchWithAuth } = useAuth();
  const viewerId = parseJwtUserId(accessToken);
  const isOwnProfile = viewerId === id;

  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [followPending, setFollowPending] = useState(false);
  const [blockPending, setBlockPending] = useState(false);
  const [blockedByViewer, setBlockedByViewer] = useState(false);
  const [tab, setTab] = useState<Tab>('posts');

  const load = useCallback(async () => {
    if (authLoading) return;
    try {
      const res = isAuthenticated
        ? await fetchWithAuth(`/api/users/${id}/profile`)
        : await fetch(`/api/users/${id}/profile`);
      if (res.status === 404) {
        setError('Profile not found.');
        return;
      }
      if (!res.ok) {
        setError('Failed to load profile.');
        return;
      }
      const json = await res.json();
      const data: PublicProfile = json.data ?? json;
      setProfile(data);
      setBlockedByViewer(Boolean(data.blockedByViewer));
      if (data.blockedByViewer) setTab('about');
    } catch {
      setError('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  }, [authLoading, id, isAuthenticated, fetchWithAuth]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- stable useCallback, guarded on auth.
    load();
  }, [load]);

  const handleFollowToggle = async () => {
    if (!profile) return;
    if (!isAuthenticated) {
      toast.error('Sign in to follow members');
      return;
    }
    const next = !profile.isFollowedByViewer;
    setProfile({
      ...profile,
      isFollowedByViewer: next,
      followerCount: profile.followerCount + (next ? 1 : -1),
    });
    setFollowPending(true);
    try {
      const res = await fetchWithAuth(`/api/users/${id}/follow`, {
        method: next ? 'POST' : 'DELETE',
      });
      if (!res.ok && res.status !== 409) {
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                isFollowedByViewer: !next,
                followerCount: prev.followerCount + (next ? -1 : 1),
              }
            : prev,
        );
        toast.error('Action failed');
        return;
      }
      toast.success(next ? 'Following' : 'Unfollowed');
    } catch {
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              isFollowedByViewer: !next,
              followerCount: prev.followerCount + (next ? -1 : 1),
            }
          : prev,
      );
    } finally {
      setFollowPending(false);
    }
  };

  const handleBlockToggle = async () => {
    if (!profile) return;
    if (!isAuthenticated) {
      toast.error('Sign in to block members');
      return;
    }

    const next = !blockedByViewer;
    const previous = profile;
    if (next) {
      setTab('about');
      setProfile({
        ...profile,
        isFollowedByViewer: false,
        followerCount: profile.isFollowedByViewer
          ? Math.max(0, profile.followerCount - 1)
          : profile.followerCount,
      });
    }
    setBlockedByViewer(next);
    setBlockPending(true);

    try {
      const res = await fetchWithAuth(`/api/users/${id}/block`, {
        method: next ? 'POST' : 'DELETE',
      });
      if (!res.ok) {
        setProfile(previous);
        setBlockedByViewer(!next);
        const err = await res.json().catch(() => ({}));
        toast.error(err.error?.message ?? 'Action failed');
        return;
      }
      toast.success(next ? 'Member blocked' : 'Member unblocked');
    } catch {
      setProfile(previous);
      setBlockedByViewer(!next);
      toast.error('Network error');
    } finally {
      setBlockPending(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="h-32 animate-pulse rounded-3xl bg-muted" />
        <div className="h-40 animate-pulse rounded-3xl bg-muted" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <p className="font-display text-2xl text-foreground">
          {error ?? 'Profile not found.'}
        </p>
      </div>
    );
  }

  const visibleTabs: readonly Tab[] = blockedByViewer ? ['about'] : ['posts', 'reposts', 'about'];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <ProfileHeader
        profile={profile}
        isOwnProfile={isOwnProfile}
        isBlockedByViewer={blockedByViewer}
        followPending={followPending}
        blockPending={blockPending}
        onFollowToggle={handleFollowToggle}
        onBlockToggle={handleBlockToggle}
      />

      {/* Tabs */}
      <div className="flex gap-6 border-b border-border/50 text-sm">
        {visibleTabs.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`relative pb-3 capitalize transition-colors ${
              tab === t
                ? 'text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {t}
            {tab === t && (
              <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-accent" />
            )}
          </button>
        ))}
      </div>

      {tab === 'posts' && !blockedByViewer && (
        <TabFeed endpoint={`/api/users/${id}/posts`} viewerId={viewerId} emptyLabel="No posts yet." />
      )}
      {tab === 'reposts' && !blockedByViewer && (
        <TabFeed
          endpoint={`/api/users/${id}/reposts`}
          viewerId={viewerId}
          emptyLabel="No reposts yet."
        />
      )}
      {tab === 'about' && <AboutPanel profile={profile} />}
    </div>
  );
}

function ProfileHeader({
  profile,
  isOwnProfile,
  followPending,
  blockPending,
  isBlockedByViewer,
  onFollowToggle,
  onBlockToggle,
}: {
  profile: PublicProfile;
  isOwnProfile: boolean;
  followPending: boolean;
  blockPending: boolean;
  isBlockedByViewer: boolean;
  onFollowToggle: () => void;
  onBlockToggle: () => void;
}) {
  return (
    <div className="rounded-3xl border border-border/60 bg-card p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar id={profile.id} name={profile.name} avatarUrl={profile.avatarUrl} size={72} />
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {profile.name}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Member since{' '}
              {new Date(profile.createdAt).toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </div>
        </div>
        {!isOwnProfile && (
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={onFollowToggle}
              disabled={followPending || isBlockedByViewer}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors disabled:opacity-60 ${
                profile.isFollowedByViewer
                  ? 'border border-border bg-background text-foreground hover:bg-muted'
                  : 'bg-primary text-primary-foreground hover:bg-primary/90'
              }`}
            >
              {profile.isFollowedByViewer ? 'Following' : 'Follow'}
            </button>
            <button
              type="button"
              onClick={onBlockToggle}
              disabled={blockPending}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors disabled:opacity-60 ${
                isBlockedByViewer
                  ? 'border-destructive bg-destructive/10 text-destructive hover:bg-destructive/15'
                  : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              {isBlockedByViewer ? 'Unblock' : 'Block'}
            </button>
          </div>
        )}
      </div>

      {isBlockedByViewer && (
        <div className="mt-5 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          This member is blocked. Their posts are hidden from your feeds until you unblock them.
        </div>
      )}

      {profile.bio && (
        <p className="mt-5 text-sm leading-relaxed text-foreground/90 sm:text-base">
          {profile.bio}
        </p>
      )}

      <div className="mt-5 flex gap-6 border-t border-border/40 pt-4 text-sm">
        <Link
          href={`/users/${profile.id}/followers`}
          className="transition-colors hover:text-foreground"
        >
          <span className="font-display text-xl font-semibold tabular-nums text-foreground">
            {profile.followerCount.toLocaleString()}
          </span>
          <span className="ml-1.5 text-xs uppercase tracking-[0.15em] text-muted-foreground">
            Followers
          </span>
        </Link>
        <Link
          href={`/users/${profile.id}/following`}
          className="transition-colors hover:text-foreground"
        >
          <span className="font-display text-xl font-semibold tabular-nums text-foreground">
            {profile.followingCount.toLocaleString()}
          </span>
          <span className="ml-1.5 text-xs uppercase tracking-[0.15em] text-muted-foreground">
            Following
          </span>
        </Link>
      </div>
    </div>
  );
}

function TabFeed({
  endpoint,
  viewerId,
  emptyLabel,
}: {
  endpoint: string;
  viewerId: string | null;
  emptyLabel: string;
}) {
  const { posts, loading, hasMore, error, loadMore, updatePost, removePost } = useFeed({
    endpoint,
    requireAuth: false,
  });

  if (error) {
    return <p className="py-8 text-center text-sm text-muted-foreground">{error}</p>;
  }

  if (posts.length === 0 && !loading) {
    return (
      <div className="rounded-3xl border border-dashed border-border/60 p-10 text-center">
        <p className="text-sm text-muted-foreground">{emptyLabel}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          viewerId={viewerId}
          onPatch={updatePost}
          onDelete={removePost}
        />
      ))}
      {hasMore && (
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
            className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
          >
            {loading ? 'Loading…' : 'Load more'}
          </button>
        </div>
      )}
    </div>
  );
}

function AboutPanel({ profile }: { profile: PublicProfile }) {
  return (
    <div className="rounded-3xl border border-border/60 bg-card p-6 space-y-4 text-sm">
      <div>
        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Joined
        </p>
        <p className="mt-1 text-foreground">
          {new Date(profile.createdAt).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })}
        </p>
      </div>
      {profile.bio ? (
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Bio
          </p>
          <p className="mt-1 whitespace-pre-wrap leading-relaxed text-foreground/90">
            {profile.bio}
          </p>
        </div>
      ) : (
        <p className="text-muted-foreground">This member hasn&rsquo;t added a bio yet.</p>
      )}
    </div>
  );
}
