"use client";

import type { RefObject } from "react";
import Link from "next/link";
import { Activity, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { MotionDiv } from "@/lib/motion";
import { snappySlideDown } from "@/lib/animations/snappy";
import { IS_DEMO } from "@/lib/demo";

type NavLink = {
  href: string;
  label: string;
};

interface SiteHeaderMobileMenuProps {
  menuRef: RefObject<HTMLDivElement | null>;
  navLinks: readonly NavLink[];
  pathname: string;
  onClose: () => void;
}

export function SiteHeaderMobileMenu({ menuRef, navLinks, pathname, onClose }: SiteHeaderMobileMenuProps) {
  return (
    <div ref={menuRef}>
      <MotionDiv
        id="mobile-nav-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        tabIndex={-1}
        variants={snappySlideDown}
        initial="hidden"
        animate="visible"
        className="border-t border-[var(--border-primary)] bg-[var(--bg-deep)] px-4 pb-4 pt-2 md:hidden"
      >
        <nav className="flex flex-col gap-1">
          <button
            type="button"
            onClick={onClose}
            className="mb-1 ml-auto inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-primary)] bg-[var(--bg-surface)]/80 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
            aria-label="Close menu"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
          {navLinks.map((link) => {
            const active = pathname === link.href || pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]",
                  active
                    ? "bg-[var(--hover-bg)] text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
                )}
              >
                {link.label}
              </Link>
            );
          })}
          <div className="my-2 h-px bg-[var(--border-primary)]" />
          <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-surface)]/80 px-3 py-2">
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[var(--text-tertiary)]">Operational Status</p>
            <p className="mt-1 flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <Activity aria-hidden="true" className="h-4 w-4 text-[var(--status-success)]" />
              All systems operational
            </p>
          </div>
          <Link
            href="/login/"
            onClick={onClose}
            className="flex min-h-11 items-center rounded-md px-3 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
          >
            Sign in
          </Link>
          <Link
            href={IS_DEMO ? "/dashboard/" : "/register/"}
            onClick={onClose}
            className="flex min-h-11 items-center justify-center rounded-md bg-[var(--brand-accent)] px-3 py-2 text-center text-sm font-medium text-[var(--bg-deep)] transition-colors hover:bg-[var(--brand-accent-hover)]"
          >
            {IS_DEMO ? "Live Demo" : "Get started"}
          </Link>
        </nav>
      </MotionDiv>
    </div>
  );
}
