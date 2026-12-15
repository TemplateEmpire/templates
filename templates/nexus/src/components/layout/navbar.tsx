'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ThemeToggle } from './theme-toggle';
import { NotificationBell } from './notification-bell';
import { useAuth } from '@/hooks/use-auth';
import { User, LogOut, Search } from 'lucide-react';
import { CMDK_OPEN_EVENT } from '@/lib/cmdk/event';

interface NavbarProps {
  onMobileMenuToggle?: () => void;
  userName?: string;
}

export function Navbar({ onMobileMenuToggle, userName }: NavbarProps) {
  const { logout } = useAuth();
  const [showMenu, setShowMenu] = useState(false);

  return (
    <header className="flex items-center h-14 px-4 border-b border-border bg-card">
      {/* Mobile hamburger */}
      <button
        className="md:hidden p-2 rounded-md hover:bg-muted transition-colors"
        aria-label="Toggle navigation"
        onClick={onMobileMenuToggle}
      >
        <span className="text-lg">{'\u2630'}</span>
      </button>

      {/* Quick-search trigger — opens the Cmd+K palette. */}
      <button
        type="button"
        aria-label="Search command palette"
        onClick={() => window.dispatchEvent(new CustomEvent(CMDK_OPEN_EVENT))}
        className="ml-2 hidden items-center gap-2 rounded-md border border-border bg-muted/50 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted md:flex"
      >
        <Search className="size-3.5" />
        <span>Search</span>
        <kbd className="ml-2 rounded border border-border bg-background px-1 py-0.5 font-mono text-[10px]">
          {'⌘'}K
        </kbd>
      </button>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Right side actions */}
      <div className="flex items-center gap-2">
        <NotificationBell />
        <ThemeToggle />

        {/* User menu dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            aria-expanded={showMenu}
            aria-haspopup="menu"
            className="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer hover:bg-muted transition-colors"
          >
            <span className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs font-medium text-muted-foreground">
              {userName ? userName.charAt(0).toUpperCase() : 'U'}
            </span>
            <span className="hidden sm:inline text-sm text-foreground">Account</span>
          </button>

          {/* Dropdown menu */}
          {showMenu && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowMenu(false)}
              />
              <div role="menu" className="absolute right-0 mt-2 w-48 rounded-lg border border-border bg-popover shadow-lg z-50">
                <div className="py-1">
                  <Link
                    role="menuitem"
                    href="/settings"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-popover-foreground hover:bg-muted transition-colors"
                    onClick={() => setShowMenu(false)}
                  >
                    <User className="h-4 w-4" />
                    <span>Settings</span>
                  </Link>
                  <button
                    role="menuitem"
                    onClick={() => {
                      setShowMenu(false);
                      logout();
                    }}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-popover-foreground hover:bg-muted transition-colors text-left"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
