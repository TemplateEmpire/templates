"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { LogOut, Settings, User } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { useFocusTrap } from "@/hooks/use-focus-trap";

export function DashboardHeader() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef, open);

  /* Close on outside click */
  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  /* Close on Escape */
  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-background/88 px-6 backdrop-blur-xl">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        Store Management
      </p>

      <div className="flex items-center gap-3">
        <ThemeToggle />

        {/* User dropdown */}
        <div ref={ref} className="relative">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Account menu"
            aria-haspopup="true"
            aria-expanded={open}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card/55 text-foreground transition-colors hover:border-primary/40 hover:text-primary"
          >
            <User size={16} />
          </button>

          <AnimatePresence>
            {open ? (
              <motion.div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-label="User menu"
                tabIndex={-1}
                initial={{ opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.96 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="absolute right-0 top-full mt-2 w-52 overflow-hidden rounded-xl border border-border bg-background/95 shadow-xl backdrop-blur-xl"
              >
                <div className="border-b border-border px-4 py-3">
                  <p className="text-sm font-medium text-foreground">Creative Director</p>
                  <p className="text-[11px] text-muted-foreground">creative@example.com</p>
                </div>
                <div className="py-1">
                  <Link
                    href="/dashboard/settings/"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:bg-card/60 hover:text-foreground"
                  >
                    <Settings size={15} />
                    Settings
                  </Link>
                  <Link
                    href="/login/"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:bg-card/60 hover:text-foreground"
                  >
                    <LogOut size={15} />
                    Sign out
                  </Link>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
