"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { Search, ArrowRight, Command, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useMotionSafe } from "@/lib/motion";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";

import { COMMANDS, type CommandItem } from "@/components/ui/command-palette-data";

interface CommandPaletteProps {
  readonly showTrigger?: boolean;
  readonly triggerLabel?: string;
  readonly triggerClassName?: string;
}

export function CommandPalette({ showTrigger = false, triggerLabel = "Jump to any screen", triggerClassName = "" }: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const motionSafe = useMotionSafe();

  const filtered = query
    ? COMMANDS.filter(
        (c) => c.label.toLowerCase().includes(query.toLowerCase()) || c.description?.toLowerCase().includes(query.toLowerCase()),
      )
    : COMMANDS;

  const groups = filtered.reduce<Record<string, CommandItem[]>>((acc, item) => {
    const group = acc[item.group] ?? [];
    group.push(item);
    acc[item.group] = group;
    return acc;
  }, {});

  /* Close + reset when the user commits to a selection via click/Enter.
     Navigation itself is handled by the `<Link>` element in each row so
     Cmd/Ctrl-click, middle-click, "open in new tab", and copy-link
     behave as native hyperlinks. */
  const handleCommit = useCallback(() => {
    setOpen(false);
    setQuery("");
  }, []);

  const dialogRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  useFocusTrap(dialogRef, open);
  useInertBackground(dialogRef, open, [backdropRef]);

  /* Auto-focus the search input on desktop only. On touch devices we skip
     it so the soft keyboard doesn't force open as soon as the palette
     appears - the user can tap the input themselves to bring up the
     keyboard. Matches iOS / Android HIG for modal-triggered inputs. */
  useEffect(() => {
    if (!open) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia("(hover: none) and (pointer: coarse)").matches) return;
    searchInputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setOpen(false);
      }
    }
    globalThis.addEventListener("keydown", onKeyDown);
    return () => globalThis.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      {showTrigger ? (
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className={`group inline-flex items-center gap-3 rounded-full border border-[var(--border-primary)] bg-[var(--bg-surface)]/80 px-3.5 py-2 text-left text-sm text-[var(--text-secondary)] backdrop-blur-xl transition-all hover:border-[var(--border-glow)] hover:text-[var(--text-primary)] hover:shadow-[0_0_24px_var(--brand-glow)] ${triggerClassName}`}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-primary)] bg-[var(--bg-deep)]/80 text-[var(--brand-accent)]">
            <Search className="h-4 w-4" />
          </span>
          <span className="hidden min-w-[10rem] flex-1 lg:block">
            <span className="block text-xs uppercase tracking-[0.2em] text-[var(--text-tertiary)]">Command Palette</span>
            <span className="mt-0.5 flex items-center gap-1.5 text-sm text-[var(--text-primary)]">
              {triggerLabel}
              <Sparkles className="h-3.5 w-3.5 text-[var(--brand-accent)] transition-transform group-hover:rotate-12" />
            </span>
          </span>
          <span className="hidden items-center gap-1 rounded-full border border-[var(--border-primary)] bg-[var(--bg-deep)] px-2 py-1 font-mono text-[10px] text-[var(--text-tertiary)] sm:inline-flex">
            <Command className="h-3 w-3" />K
          </span>
        </button>
      ) : null}

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              ref={backdropRef}
              initial={motionSafe ? { opacity: 0 } : false}
              animate={{ opacity: 1 }}
              exit={motionSafe ? { opacity: 0 } : undefined}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 z-[500] bg-[var(--bg-deep)]/80 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />

            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label="Command palette"
              tabIndex={-1}
              initial={motionSafe ? { opacity: 0, scale: 0.96, y: -8 } : false}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={motionSafe ? { opacity: 0, scale: 0.96, y: -8 } : undefined}
              transition={motionSafe ? { type: "spring", stiffness: 500, damping: 30, mass: 0.8 } : { duration: 0 }}
              className="fixed left-1/2 top-[14%] z-[501] w-full max-w-xl -translate-x-1/2 overflow-hidden rounded-[1.25rem] border border-[var(--border-primary)] bg-[var(--bg-surface)] shadow-[0_24px_120px_var(--shadow-modal)]"
            >
              <div className="border-b border-[var(--border-primary)] bg-[radial-gradient(circle_at_top,var(--brand-glow),transparent_60%)] px-4 py-3">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.22em] text-[var(--text-tertiary)]">Navigation</p>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">Search routes, SDKs, settings, and operational views.</p>
                  </div>
                  <span className="hidden items-center gap-1 rounded-full border border-[var(--border-primary)] bg-[var(--bg-deep)] px-2 py-1 font-mono text-[10px] text-[var(--text-tertiary)] sm:inline-flex">
                    <Command className="h-3 w-3" />K
                  </span>
                </div>

                <div className="flex items-center gap-3 rounded-full border border-[var(--border-primary)] bg-[var(--bg-deep)]/80 px-4 py-3">
                  <Search className="h-4 w-4 shrink-0 text-[var(--text-tertiary)]" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search commands, pages, and SDK guides..."
                    aria-label="Search commands"
                    className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)] focus-visible:rounded-sm"
                  />
                  <kbd className="hidden rounded-full border border-[var(--border-primary)] bg-[var(--bg-surface)] px-2 py-1 font-mono text-[10px] text-[var(--text-tertiary)] sm:inline-block">
                    ESC
                  </kbd>
                </div>
              </div>

              <div className="max-h-[420px] overflow-y-auto p-2">
                {Object.entries(groups).map(([group, items]) => (
                  <div key={group} className="pb-2 last:pb-0">
                    <p className="px-2 py-2 text-[10px] font-medium uppercase tracking-[0.24em] text-[var(--text-tertiary)]">{group}</p>
                    {items.map((item) => (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={handleCommit}
                        className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)] focus-visible:bg-[var(--hover-bg)] focus-visible:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--brand-accent)]"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-primary)] bg-[var(--bg-deep)] text-[var(--text-tertiary)] transition-colors group-hover:border-[var(--border-glow)] group-hover:text-[var(--brand-accent)]">
                          <item.icon className="h-4 w-4" />
                        </span>
                        <span className="flex-1 text-left">
                          <span className="block text-sm text-[var(--text-primary)]">{item.label}</span>
                          {item.description ? (
                            <span className="mt-0.5 block text-xs text-[var(--text-tertiary)]">{item.description}</span>
                          ) : null}
                        </span>
                        <ArrowRight
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 text-[var(--text-tertiary)] opacity-0 transition-[opacity,transform] group-hover:translate-x-0.5 group-hover:opacity-100 group-focus-visible:translate-x-0.5 group-focus-visible:opacity-100"
                        />
                      </Link>
                    ))}
                  </div>
                ))}
                {filtered.length === 0 ? <p className="py-8 text-center text-sm text-[var(--text-tertiary)]">No results found.</p> : null}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
