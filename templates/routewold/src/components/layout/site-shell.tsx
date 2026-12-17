"use client";

import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { PageTransition } from "@/lib/gsap-toolkit";

interface SiteShellProps {
  children: React.ReactNode;
}

export function SiteShell({ children }: SiteShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-[var(--bg-deep)]">
      <Navbar />
      <main id="main-content" className="flex-1">
        <PageTransition duration={0.25}>
          {children}
        </PageTransition>
      </main>
      <Footer />
    </div>
  );
}
