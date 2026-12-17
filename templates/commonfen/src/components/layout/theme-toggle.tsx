'use client';

import { useSyncExternalStore, useCallback } from 'react';
import { useTheme } from '@/hooks/use-theme';
import { Button } from '@/components/ui/button';

/* Subscribe to nothing — just marks component as client-mounted */
const subscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const cycle = useCallback(() => {
    const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
    setTheme(next);
  }, [theme, setTheme]);

  // Render a stable placeholder on the server to avoid hydration mismatch
  const icon = !mounted ? '⚙' : theme === 'light' ? '☀' : theme === 'dark' ? '🌙' : '⚙';
  const label = !mounted ? 'Theme' : theme === 'light' ? 'Light' : theme === 'dark' ? 'Dark' : 'System';

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={cycle}
      aria-label={`Theme: ${label}. Click to change.`}
      className="gap-1.5"
    >
      <span>{icon}</span>
      <span className="hidden sm:inline text-xs">{label}</span>
    </Button>
  );
}
