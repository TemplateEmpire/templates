"use client";

import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { PageTransition } from "@/lib/gsap-toolkit";

interface SiteShellProps {
  children: React.ReactNode;
}

export function SiteShell({ children }: SiteShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-(--bg-base)">
      <Navbar />
      <main id="main-content" className="flex-1 pt-16" tabIndex={-1}>
        <PageTransition variant="fade" duration={0.35}>
          {children}
        </PageTransition>
      </main>
      <Footer />
    </div>
  );
}
