"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Truck, Navigation2, Clock, ShieldCheck, ClipboardCheck, Sun, Moon, Settings, LogOut } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "@/components/providers";
import { ConnectionPill } from "@/components/ui/connection-pill";
import { MotionScope } from "@/components/layout/motion-scope";

const DRIVER_NAV = [
  { href: "/driver-portal/my-routes/", label: "My Routes", icon: Navigation2 },
  { href: "/driver-portal/vehicle-check/", label: "Vehicle Check", icon: ClipboardCheck },
  { href: "/driver-portal/hours-of-service/", label: "Hours of Service", icon: Clock },
  { href: "/driver-portal/inspections/", label: "Inspections", icon: ShieldCheck },
];

/* ── Premium Theme Slider ───────────────────────────────────────────────── */

function ThemeSlider() {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="w-[72px] h-12" aria-hidden="true" />;
  }

  const isDark = theme === "dark";

  return (
    <button
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={(e) => toggleTheme(e)}
      className="relative flex items-center w-[72px] h-12 min-h-[48px] rounded-full bg-[var(--bg-surface)] border border-[var(--border-default)] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
    >
      <motion.span
        className="absolute left-1 size-10 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-default)] shadow-sm flex items-center justify-center"
        animate={{ x: isDark ? 24 : 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isDark ? "moon" : "sun"}
            initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 90, scale: 0.5 }}
            transition={{ duration: 0.15 }}
          >
            {isDark ? (
              <Moon className="size-4" aria-hidden="true" />
            ) : (
              <Sun className="size-4" aria-hidden="true" />
            )}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </button>
  );
}

/* ── User Dropdown ──────────────────────────────────────────────────────── */

function DriverDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  return (
    <div className="relative" ref={ref}>
      <button
        ref={triggerRef}
        onClick={() => setOpen((prev) => !prev)}
        className="size-12 min-h-[48px] min-w-[48px] rounded-full bg-[var(--accent)] flex items-center justify-center text-[var(--accent-foreground)] text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
        aria-expanded={open}
      >
        <span aria-hidden="true">MS</span>
        <span className="sr-only">Driver menu</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-full mt-2 w-56 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-lg overflow-hidden z-50"
          >
            <div className="px-4 py-3 border-b border-[var(--border-subtle)]">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Mateo Silva
              </p>
              <p className="text-xs text-[var(--text-tertiary)]">Driver</p>
            </div>
            <div className="py-1">
              <Link
                href="/app/settings/"
                className="flex items-center gap-2 px-4 py-3 min-h-[48px] text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] transition-colors"
                onClick={() => setOpen(false)}
              >
                <Settings className="size-4 text-[var(--text-tertiary)]" aria-hidden="true" />
                Settings
              </Link>
              <button
                className="flex items-center gap-2 w-full px-4 py-3 min-h-[48px] text-sm text-[var(--alert-warning)] hover:bg-[var(--bg-elevated)] transition-colors"
                onClick={() => setOpen(false)}
              >
                <LogOut className="size-4" aria-hidden="true" />
                Sign out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Driver Portal Layout ───────────────────────────────────────────────── */

export default function DriverPortalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  /* Content-area transition mask */
  const [maskVisible, setMaskVisible] = useState(false);
  const [maskOpacity, setMaskOpacity] = useState(0);
  const prevPathname = useRef(pathname);

  useEffect(() => {
    if (pathname !== prevPathname.current) {
      prevPathname.current = pathname;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setMaskOpacity(0);
          setTimeout(() => setMaskVisible(false), 250);
        });
      });
    }
  }, [pathname]);

  const handleNavClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      if (href === pathname) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      e.preventDefault();
      setMaskVisible(true);
      requestAnimationFrame(() => setMaskOpacity(1));

      setTimeout(() => {
        router.push(href);
      }, 250);
    },
    [pathname, router],
  );

  return (
    <MotionScope>
    <div className="flex min-h-dvh flex-col bg-[var(--bg-deep)]">
      {/* Header */}
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-base)]">
        <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex items-center justify-center size-8 rounded-lg bg-[var(--accent)]">
              <Truck className="size-4 text-[var(--accent-foreground)]" aria-hidden="true" />
            </span>
            <span className="font-semibold text-[var(--text-primary)]">Driver Portal</span>
          </div>
          <div className="flex items-center gap-3">
            <ConnectionPill />
            <ThemeSlider />
            <DriverDropdown />
            <Link href="/app/" className="hidden sm:inline-flex items-center min-h-[48px] px-2 text-xs text-[var(--accent-text)] hover:underline">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </header>

      {/* Nav tabs */}
      <nav className="border-b border-[var(--border-subtle)] bg-[var(--bg-base)]">
        <div className="mx-auto max-w-5xl px-4 flex gap-1 overflow-x-auto">
          {DRIVER_NAV.map((item) => {
            const active =
              pathname === item.href || pathname === item.href.replace(/\/$/, "");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-1.5 px-4 py-3.5 min-h-[48px] text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  active
                    ? "text-[var(--text-primary)] border-[var(--accent)]"
                    : "text-[var(--text-secondary)] border-transparent hover:text-[var(--text-primary)] hover:border-[var(--accent)]"
                }`}
              >
                <item.icon className="size-4" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Content */}
      <main className="flex-1 mx-auto max-w-5xl w-full px-4 py-8 relative">
        {children}

        {/* Content-area transition mask */}
        {maskVisible && (
          <div
            className="absolute inset-0 z-[100] bg-[var(--bg-deep)] pointer-events-none"
            style={{
              opacity: maskOpacity,
              transition: "opacity 250ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            aria-hidden="true"
          />
        )}
      </main>
    </div>
    </MotionScope>
  );
}
