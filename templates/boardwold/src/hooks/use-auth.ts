'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';

/**
 * In-memory auth hook.
 *
 * Access tokens are held in React state (never localStorage).
 * Refresh tokens are httpOnly cookies managed by the server.
 * On mount, attempts a silent refresh to restore the session.
 */

let memoryToken: string | null = null;

export function setMemoryAccessToken(token: string | null): void {
  memoryToken = token;
}

// Module-level singleton for the init refresh — survives React Strict Mode
// double-mount without firing two token rotations.
let initRefreshPromise: Promise<string | null> | null = null;

export function useAuth() {
  const router = useRouter();
  const [accessToken, setAccessTokenState] = useState<string | null>(memoryToken);
  const [isLoading, setIsLoading] = useState(!memoryToken);
  const refreshPromiseRef = useRef<Promise<string | null> | null>(null);

  const setAccessToken = useCallback((token: string | null) => {
    setMemoryAccessToken(token);
    setAccessTokenState(token);
  }, []);

  const refresh = useCallback(async (): Promise<string | null> => {
    // Deduplicate concurrent refresh calls — prevents consuming rotated token twice
    if (refreshPromiseRef.current) {
      return refreshPromiseRef.current;
    }

    const promise = (async () => {
      try {
        const res = await fetch('/api/auth/refresh', {
          method: 'POST',
          credentials: 'include',
        });
        if (!res.ok) return null;
        const data = await res.json();
        const token = data.data?.accessToken ?? null;
        setAccessToken(token);
        return token;
      } catch {
        return null;
      } finally {
        refreshPromiseRef.current = null;
      }
    })();

    refreshPromiseRef.current = promise;
    return promise;
  }, [setAccessToken]);

  const logout = useCallback(async () => {
    try {
      const token = memoryToken;
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        credentials: 'include',
      });
    } catch {
      // Best-effort
    }
    setAccessToken(null);
    router.push('/login');
  }, [setAccessToken, router]);

  const fetchWithAuth = useCallback(
    async (url: string, options: RequestInit = {}): Promise<Response> => {
      try {
        const token = memoryToken;
        const headers = new Headers(options.headers);
        if (token) headers.set('Authorization', `Bearer ${token}`);

        let res = await fetch(url, { ...options, headers, credentials: 'include' });

        // If 401, try refreshing once
        if (res.status === 401) {
          const newToken = await refresh();
          if (newToken) {
            headers.set('Authorization', `Bearer ${newToken}`);
            res = await fetch(url, { ...options, headers, credentials: 'include' });
          }
        }

        return res;
      } catch {
        // Network error (offline, DNS failure, CORS block) — return a synthetic 503
        // so callers can handle it uniformly via res.ok checks instead of needing try/catch.
        // status:0 is not a valid Response constructor argument in browsers.
        return new Response(
          JSON.stringify({ error: { code: 'NETWORK_ERROR', message: 'Network request failed' } }),
          { status: 503, headers: { 'Content-Type': 'application/json' } },
        );
      }
    },
    [refresh],
  );

  // On mount: try silent refresh if no token in memory.
  // Uses a module-level singleton promise so React Strict Mode double-mount
  // doesn't fire two token rotations (which would invalidate the first).
  useEffect(() => {
    if (memoryToken) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- Bootstrap: when token is already cached, flip loading off synchronously to avoid a flash.
      setIsLoading(false);
      return;
    }

    if (!initRefreshPromise) {
      initRefreshPromise = (async () => {
        try {
          const res = await fetch('/api/auth/refresh', {
            method: 'POST',
            credentials: 'include',
          });
          if (res.ok) {
            const data = await res.json();
            return data.data?.accessToken ?? null;
          }
        } catch {
          // No valid session
        }
        return null;
      })();
    }

    initRefreshPromise.then((token) => {
      if (token) setAccessToken(token);
      setIsLoading(false);
      initRefreshPromise = null;
    });
  }, [setAccessToken]);

  return {
    accessToken,
    isLoading,
    isAuthenticated: !!accessToken,
    setAccessToken,
    refresh,
    logout,
    fetchWithAuth,
  };
}
