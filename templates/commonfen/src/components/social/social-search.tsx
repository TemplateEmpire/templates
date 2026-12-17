'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, Hash } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Avatar } from './avatar';

// Navbar search: type-ahead for users. Queries /api/users/search with a
// 250ms debounce; also surfaces a "Go to #tag" shortcut when the input
// starts with `#`.

interface UserResult {
  id: string;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
  isFollowedByViewer: boolean;
}

const HASHTAG_RE = /^#([A-Za-z0-9_][\w-]{0,63})$/;

export function SocialSearch() {
  const { isAuthenticated, fetchWithAuth } = useAuth();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<UserResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const trimmed = query.trim();
  const hashtagMatch = trimmed.match(HASHTAG_RE);

  const search = useCallback(
    async (q: string) => {
      if (!isAuthenticated) return;
      const qTrim = q.trim();
      if (qTrim.length === 0 || qTrim.startsWith('#')) {
        setResults([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await fetchWithAuth(`/api/users/search?q=${encodeURIComponent(qTrim)}&limit=5`);
        if (!res.ok) {
          setResults([]);
          return;
        }
        const json = await res.json();
        const data = json.data ?? json;
        setResults((data.users ?? []) as UserResult[]);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    },
    [isAuthenticated, fetchWithAuth],
  );

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(query), 250);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, search]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (hashtagMatch) {
      router.push(`/hashtags/${hashtagMatch[1]!.toLowerCase()}`);
      setQuery('');
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div ref={containerRef} className="relative w-full max-w-sm">
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder="Search members or #tags…"
            className="h-9 w-full rounded-full border border-border bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
          />
        </div>
      </form>

      {open && (trimmed.length > 0 || loading) && (
        <div className="absolute left-0 right-0 top-11 z-50 overflow-hidden rounded-2xl border border-border bg-popover shadow-lg">
          {hashtagMatch && (
            <Link
              href={`/hashtags/${hashtagMatch[1]!.toLowerCase()}`}
              onClick={() => {
                setQuery('');
                setOpen(false);
              }}
              className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted"
            >
              <span className="flex size-9 items-center justify-center rounded-2xl bg-accent/15 text-accent">
                <Hash className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">
                  Go to #{hashtagMatch[1]}
                </p>
                <p className="text-xs text-muted-foreground">Browse posts with this tag</p>
              </div>
            </Link>
          )}

          {!hashtagMatch && loading && (
            <p className="px-4 py-3 text-xs text-muted-foreground">Searching…</p>
          )}

          {!hashtagMatch && !loading && results.length === 0 && trimmed.length > 0 && (
            <p className="px-4 py-3 text-xs text-muted-foreground">No members found.</p>
          )}

          {!hashtagMatch &&
            results.map((u) => (
              <Link
                key={u.id}
                href={`/users/${u.id}`}
                onClick={() => {
                  setQuery('');
                  setOpen(false);
                }}
                className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-muted"
              >
                <Avatar id={u.id} name={u.name} avatarUrl={u.avatarUrl} size={40} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{u.name}</p>
                  {u.bio && (
                    <p className="truncate text-xs text-muted-foreground">{u.bio}</p>
                  )}
                </div>
                {u.isFollowedByViewer && (
                  <span className="shrink-0 rounded-full bg-forest/15 px-2 py-0.5 text-[10px] font-medium text-forest">
                    Following
                  </span>
                )}
              </Link>
            ))}
        </div>
      )}
    </div>
  );
}
