"use client";

import { Navbar } from "./navbar";
import { Footer } from "./footer";
import { MotionScope } from "./motion-scope";
import { PageTransition } from "@/lib/gsap-toolkit";

/**
 * Marketing-surface shell. Wraps the page in <MotionScope> so Navbar's
 * AnimatePresence mobile menu (and any other raw motion.* descendants)
 * inherit a single <MotionConfig reducedMotion="user"> without forcing
 * dashboard or auth bundles to import Motion's runtime.
 */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <MotionScope>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <PageTransition variant="slideUp" duration={0.35}>
          {children}
        </PageTransition>
      </main>
      <Footer />
    </MotionScope>
  );
}
