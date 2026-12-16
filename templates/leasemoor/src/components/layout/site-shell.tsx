"use client";

import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { MarketingTransition } from "@/lib/view-transition";
import { MotionScope } from "@/components/layout/motion-scope";

interface SiteShellProps {
  children: React.ReactNode;
  hideFooter?: boolean;
}

export default function SiteShell({ children, hideFooter = false }: SiteShellProps) {
  return (
    <MotionScope>
      <div className="flex min-h-dvh flex-col" style={{ background: "var(--bg-deep)" }}>
        <Navbar />
        <main id="main-content" className="flex-1 pt-16">
          <MarketingTransition>
            {children}
          </MarketingTransition>
        </main>
        {!hideFooter && <Footer />}
      </div>
    </MotionScope>
  );
}
