'use client';

/**
 * Cmd+K command palette — Phase 4 B7.
 *
 * In-house implementation (no `cmdk` dep). Listens for ⌘K / Ctrl+K on the
 * window and toggles a Dialog containing an autofocused search input plus
 * grouped results. Arrow keys navigate, Enter activates, Esc closes.
 *
 * Search is debounced 200ms and hits `/api/admin/search`. Permission
 * filtering is done server-side; the client just renders what comes back.
 *
 * Mounted once at the dashboard layout root so it's available on every
 * admin page. Developers can swap in `cmdk` or any other library by replacing
 * the keyboard handler + result list — the API surface stays stable.
 */
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useRouter } from 'next/navigation';
import { Search, Users, FileText, Settings, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { CMDK_OPEN_EVENT } from '@/lib/cmdk/event';

type ItemType = 'user' | 'audit' | 'setting' | 'route';

interface SearchItem {
  id: string;
  type: ItemType;
  title: string;
  subtitle?: string;
  href: string;
}

interface SearchGroup {
  name: string;
  items: SearchItem[];
}

interface SearchResponse {
  data: { groups: SearchGroup[] };
}

const ICON_BY_TYPE: Record<ItemType, React.ComponentType<{ className?: string }>> = {
  user: Users,
  audit: FileText,
  setting: Settings,
  route: ArrowRight,
};

export function CommandPalette() {
  const router = useRouter();
  const { isAuthenticated, fetchWithAuth } = useAuth();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [groups, setGroups] = useState<SearchGroup[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Flatten groups → indexed list so arrow keys can iterate. Memoised
  // because the result keyboard handler depends on the same flat order.
  const flatItems = useMemo(() => groups.flatMap((g) => g.items), [groups]);

  // ⌘K / Ctrl+K toggles the palette. Detects either modifier so the same
  // handler works on macOS and Windows/Linux without OS sniffing.
  useEffect(() => {
    function onKey(e: KeyboardEvent): void {
      const isCmdK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k';
      if (isCmdK) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    function onOpen(): void {
      setOpen(true);
    }
    window.addEventListener('keydown', onKey);
    window.addEventListener(CMDK_OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(CMDK_OPEN_EVENT, onOpen);
    };
  }, []);

  // Run a search 200ms after the user stops typing. Empty query still
  // returns the routes group (server-side default), which gives the
  // palette an immediately useful list when first opened.
  useEffect(() => {
    if (!open || !isAuthenticated) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        setBusy(true);
        const url = `/api/admin/search?q=${encodeURIComponent(query)}`;
        const res = await fetchWithAuth(url);
        if (!res.ok) {
          setGroups([]);
          return;
        }
        const body = (await res.json()) as SearchResponse;
        setGroups(body.data?.groups ?? []);
        setActiveIndex(0);
      } finally {
        setBusy(false);
      }
    }, 200);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [open, query, isAuthenticated, fetchWithAuth]);

  // Reset query on close so re-opening is fresh.
  useEffect(() => {
    if (!open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- Reset palette state when the dialog closes; running outside an effect would mean the parent must trigger this on every onOpenChange, which is more error-prone.
      setQuery('');
      setGroups([]);
      setActiveIndex(0);
    }
  }, [open]);

  const handleActivate = useCallback(
    (item: SearchItem) => {
      setOpen(false);
      router.push(item.href);
    },
    [router],
  );

  const handleListKey = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (flatItems.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => (i + 1) % flatItems.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => (i - 1 + flatItems.length) % flatItems.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const item = flatItems[activeIndex];
        if (item) handleActivate(item);
      }
    },
    [flatItems, activeIndex, handleActivate],
  );

  let runningIndex = 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-xl p-0">
        <DialogTitle className="sr-only">Quick search</DialogTitle>
        <div
          className="flex flex-col"
          onKeyDown={handleListKey}
          data-testid="cmdk-root"
        >
          <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
            <Search className="size-4 text-muted-foreground" />
            <input
              ref={inputRef}
              type="text"
              autoFocus
              role="combobox"
              aria-controls="cmdk-listbox"
              aria-expanded
              aria-autocomplete="list"
              aria-label="Search users, audit events, settings, routes"
              placeholder="Search users, audit, settings…"
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {busy && <Loader2 className="size-3.5 animate-spin text-muted-foreground" />}
            <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline-block">
              ESC
            </kbd>
          </div>
          <div
            id="cmdk-listbox"
            role="listbox"
            className="max-h-[60vh] overflow-y-auto p-2"
          >
            {groups.length === 0 ? (
              <p className="px-3 py-4 text-sm text-muted-foreground">
                {busy ? 'Searching…' : 'Type to search across the admin surface.'}
              </p>
            ) : (
              groups.map((group) => (
                <div key={group.name} className="mb-2">
                  <div className="px-2 py-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {group.name}
                  </div>
                  <ul>
                    {group.items.map((item) => {
                      const idx = runningIndex++;
                      const Icon = ICON_BY_TYPE[item.type];
                      const isActive = idx === activeIndex;
                      return (
                        <li key={`${item.type}:${item.id}`}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            onClick={() => handleActivate(item)}
                            onMouseEnter={() => setActiveIndex(idx)}
                            className={cn(
                              'flex w-full items-center gap-3 rounded-md px-2 py-2 text-left text-sm transition-colors',
                              isActive
                                ? 'bg-muted text-foreground'
                                : 'text-foreground hover:bg-muted/60',
                            )}
                          >
                            <Icon className="size-4 shrink-0 text-muted-foreground" />
                            <span className="min-w-0 flex-1 truncate">{item.title}</span>
                            {item.subtitle && (
                              <span className="ml-2 max-w-[40%] truncate text-xs text-muted-foreground">
                                {item.subtitle}
                              </span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
