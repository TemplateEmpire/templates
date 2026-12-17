"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Building2, Settings, LogOut } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import DashboardNav from "@/components/layout/dashboard-nav";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import ThemeSlider from "@/components/layout/theme-slider";
import { DASHBOARD_NAV_LINKS, SITE_CONFIG } from "@/lib/site";
import { cn } from "@/lib/utils";

const SIDEBAR_KEY = "leasemoor-sidebar-collapsed";

interface DashboardShellProps {
  children: React.ReactNode;
  heading?: string;
  description?: string;
  actions?: React.ReactNode;
}

export default function DashboardShell({
  children,
  heading,
  description,
  actions,
}: DashboardShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // Read the saved state after hydration so the first render matches the server.
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCollapsed(localStorage.getItem(SIDEBAR_KEY) === "true");
    } catch {
      /* storage denied: keep the sidebar open */
    }
  }, []);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Persist sidebar collapsed state
  const handleToggle = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(SIDEBAR_KEY, String(next));
      return next;
    });
  }, []);

  // Outside-click close for user dropdown
  useEffect(() => {
    if (!dropdownOpen) return;
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [dropdownOpen]);

  // Close dropdown on route change — intentional synchronisation with router state
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setDropdownOpen(false); setMobileNavOpen(false); }, [pathname]);

  return (
    <div className="flex min-h-dvh" style={{ backgroundColor: "var(--bg-deep)" }}>
      {/* Sidebar */}
      <DashboardNav collapsed={collapsed} onToggle={handleToggle} />

      {/* Main content */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top bar */}
        <header
          className="sticky top-0 z-20 flex h-16 items-center justify-between px-4 sm:px-6 border-b"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--scrim-white-08)",
          }}
        >
          {/* Mobile menu button */}
          <button
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={18} />
          </button>

          {/* Page heading */}
          {heading && (
            <div className="hidden lg:block">
              <h1
                className="text-base font-semibold leading-tight"
                style={{ color: "var(--text-primary)" }}
              >
                {heading}
              </h1>
              {description && (
                <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
                  {description}
                </p>
              )}
            </div>
          )}

          {/* Right side: actions + theme toggle + user dropdown */}
          <div className="flex items-center gap-2 ml-auto">
            {actions}

            <ThemeSlider />

            {/* User dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex items-center gap-2 rounded-lg p-1 hover:bg-[var(--bg-elevated)] transition-colors"
                aria-haspopup="true"
                aria-expanded={dropdownOpen}
              >
                <Avatar size="sm">
                  <AvatarFallback
                    style={{
                      backgroundColor: "var(--brand-accent-subtle)",
                      color: "var(--brand-accent-text)",
                      borderWidth: "1px",
                      borderStyle: "solid",
                      borderColor: "var(--brand-accent-glow)",
                    }}
                  >
                    {SITE_CONFIG.demoAccount.initials}
                  </AvatarFallback>
                </Avatar>
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute right-0 top-full mt-2 w-48 rounded-xl py-1.5 border z-50"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--scrim-white-10)",
                      boxShadow: "0 8px 32px var(--scrim-black-35)",
                    }}
                  >
                    <div
                      className="px-3 py-2 border-b mb-1"
                      style={{ borderColor: "var(--scrim-white-08)" }}
                    >
                      <p
                        className="text-sm font-medium truncate"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {SITE_CONFIG.demoAccount.name}
                      </p>
                      <p
                        className="text-xs truncate"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {SITE_CONFIG.demoAccount.email}
                      </p>
                    </div>
                    <Link
                      href="/dashboard/settings/"
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
                    >
                      <Settings size={14} />
                      Settings
                    </Link>
                    <button
                      className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <LogOut size={14} />
                      Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Mobile page heading */}
        {heading && (
          <div className="lg:hidden px-4 pt-4 pb-0">
            <h1
              className="text-lg font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              {heading}
            </h1>
            {description && (
              <p className="text-sm mt-0.5" style={{ color: "var(--text-secondary)" }}>
                {description}
              </p>
            )}
          </div>
        )}

        {/* Page content — dashboard transitions happen here */}
        <main id="main-content" className="flex-1 overflow-y-auto p-4 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile nav drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <>
            <motion.div
              key="mobile-backdrop"
              initial={false}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-30 lg:hidden"
              style={{ backgroundColor: "var(--scrim-black-60)" }}
              onClick={() => setMobileNavOpen(false)}
            />
            <motion.div
              key="mobile-nav"
              initial={false}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              className="fixed left-0 top-0 bottom-0 z-40 w-64 flex flex-col lg:hidden"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderRightWidth: "1px",
                borderRightStyle: "solid",
                borderRightColor: "var(--scrim-white-08)",
              }}
            >
              <div
                className="flex items-center justify-between h-16 px-5 border-b"
                style={{ borderColor: "var(--scrim-white-08)" }}
              >
                <Link href="/" className="flex items-center gap-2.5" style={{ color: "var(--text-primary)" }}>
                  <div
                    className="flex h-7 w-7 items-center justify-center rounded-lg"
                    style={{ backgroundColor: "var(--brand-accent)", color: "var(--on-accent)" }}
                  >
                    <Building2 size={14} strokeWidth={2.5} />
                  </div>
                  <span className="font-display font-semibold text-sm">Leasemoor</span>
                </Link>
                <button
                  onClick={() => setMobileNavOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] transition-colors"
                  aria-label="Close navigation"
                >
                  <X size={16} />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1">
                {DASHBOARD_NAV_LINKS.map((link) => {
                  const active = pathname === link.href;
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileNavOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 min-h-[44px] text-sm font-medium transition-colors duration-150",
                        active
                          ? "text-[var(--brand-accent-text)]"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]",
                      )}
                      style={active ? { backgroundColor: "var(--brand-accent-subtle)" } : {}}
                    >
                      <Icon size={16} />
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
