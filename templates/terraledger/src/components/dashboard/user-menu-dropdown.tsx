"use client";

/* DEMO_CONTENT — Organisation name ("Boreal"), team label ("ESG Team"), and
   the avatar initials are placeholders. Wire to your user/org provider before shipping. */

import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, Settings, LogOut } from "lucide-react";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { cn } from "@/lib/utils";

interface UserMenuDropdownProps {
  onOpenChange?: (open: boolean) => void;
}

export function UserMenuDropdown({ onOpenChange }: UserMenuDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef, open);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    if (open) {
      document.addEventListener("mousedown", onClickOutside);
      document.addEventListener("keydown", onKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function toggle() {
    setOpen((v) => !v);
    onOpenChange?.(!open);
  }

  // WAI-ARIA menu keyboard model — opting into role="menu" commits us to
  // arrow-key roving focus and Home/End jumps. (Printable-character type-
  // ahead is a SHOULD in the WAI-ARIA Authoring Practices but not
  // implemented here — the menu has only two items, so it would add
  // complexity for negligible benefit. Add it back if the menu grows.)
  // Without this handler the role promises menu semantics but only Tab and
  // Escape work, which is a contract violation for assistive-tech users.
  function handleMenuKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const panel = panelRef.current;
    if (!panel) return;
    const items = Array.from(
      panel.querySelectorAll<HTMLElement>('[role="menuitem"]'),
    );
    if (items.length === 0) return;
    const currentIdx = items.findIndex((el) => el === document.activeElement);

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = currentIdx < 0 ? 0 : (currentIdx + 1) % items.length;
      items[next]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = currentIdx <= 0 ? items.length - 1 : currentIdx - 1;
      items[prev]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items[items.length - 1]?.focus();
    }
  }

  // Focus the first menuitem when the panel opens — without this, the open
  // state lands focus on the panel container, leaving the user one Tab
  // press away from the first action.
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      const first = panelRef.current?.querySelector<HTMLElement>('[role="menuitem"]');
      first?.focus();
    }, 0);
    return () => window.clearTimeout(t);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={toggle}
        className="flex items-center gap-1.5 rounded-lg p-0.5 pr-1.5 min-h-11 hover:bg-muted transition-colors"
        aria-label="User menu"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <div aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-md bg-[color:var(--scope-1)]/10 border border-[color:var(--scope-1)]/20 text-xs font-semibold text-foreground">
          AC
        </div>
        <ChevronDown className={cn("h-3 w-3 text-muted-foreground transition-transform duration-150", open && "rotate-180")} />
      </button>

      {open && (
        <div
          ref={panelRef}
          role="menu"
          aria-label="User menu"
          tabIndex={-1}
          onKeyDown={handleMenuKeyDown}
          className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-border bg-popover shadow-xl overflow-hidden z-50 focus:outline-none"
        >
          <div className="px-4 py-3 border-b border-border">
            <p className="text-xs font-semibold text-popover-foreground">Boreal</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">ESG Team</p>
          </div>
          <div className="py-1">
            <Link
              href="/dashboard/settings/"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-sm text-popover-foreground hover:bg-muted transition-colors"
            >
              <Settings className="h-3.5 w-3.5 text-muted-foreground" />
              Settings
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-destructive hover:bg-muted transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
