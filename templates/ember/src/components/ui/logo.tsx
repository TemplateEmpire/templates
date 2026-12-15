"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { SITE_CONFIG } from "@/config/site";

interface LogoProps {
  /** White icon bg + white text — auth page decorative panels */
  white?: boolean;
  /** Hide the wordmark (sidebar collapsed state) */
  collapsed?: boolean;
  /** Animate the wordmark in/out (sidebar use only) */
  animated?: boolean;
  /** text-base instead of text-lg */
  small?: boolean;
  className?: string;
}

/**
 * Universal Ember logo. Links to "/" on every page; on the home page it
 * smooth-scrolls to the top instead of triggering a navigation.
 */
export function Logo({
  white = false,
  collapsed = false,
  animated = false,
  small = false,
  className,
}: LogoProps) {
  const pathname = usePathname();
  const isHome = pathname === "/" || pathname === "";

  function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (isHome) {
      e.preventDefault();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    }
  }

  const wordmarkClass = cn(
    "font-display font-bold tracking-tight",
    small ? "text-base" : "text-lg",
    white ? "text-white" : "text-(--fg)",
  );

  const wordmark = animated ? (
    <AnimatePresence>
      {!collapsed && (
        <motion.span
          initial={false}
          animate={{ opacity: 1, width: "auto" }}
          exit={{ opacity: 0, width: 0 }}
          transition={{ duration: 0.2 }}
          className={cn(wordmarkClass, "overflow-hidden whitespace-nowrap")}
        >
          {SITE_CONFIG.name}
        </motion.span>
      )}
    </AnimatePresence>
  ) : collapsed ? null : (
    <span className={wordmarkClass}>{SITE_CONFIG.name}</span>
  );

  return (
    <Link
      href="/"
      onClick={handleClick}
      className={cn("flex items-center gap-2 shrink-0", className)}
      aria-label={`${SITE_CONFIG.name} home`}
    >
      <div
        className={cn(
          "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
          white ? "bg-white/20" : "bg-(--primary)",
        )}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M3 3h4v4H3V3zm6 0h4v4H9V3zm-6 6h4v4H3V9zm6 0h4v4H9V9z"
            fill="white"
            fillOpacity="0.9"
          />
        </svg>
      </div>
      {wordmark}
    </Link>
  );
}
