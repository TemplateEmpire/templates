"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Navbar } from "./navbar";
import { Footer } from "./footer";
import { PageTransition } from "@/lib/gsap-toolkit";

interface SiteShellProps {
  children: React.ReactNode;
}

export function SiteShell({ children }: SiteShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [fadeVisible, setFadeVisible] = useState(false);
  const [fadeOpacity, setFadeOpacity] = useState(0);
  const prevPathname = useRef(pathname);

  // Reveal content after route change
  useEffect(() => {
    if (pathname !== prevPathname.current) {
      prevPathname.current = pathname;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setFadeOpacity(0);
          setTimeout(() => setFadeVisible(false), 300);
        });
      });
    }
  }, [pathname]);

  const handleLinkClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    // Skip dashboard-to-dashboard links (those use their own mask transition)
    if (href.startsWith("/app/")) return;
    if (href === pathname) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    e.preventDefault();
    setFadeVisible(true);
    requestAnimationFrame(() => setFadeOpacity(1));
    setTimeout(() => {
      router.push(href);
    }, 300);
  }, [pathname, router]);

  return (
    <div className="flex min-h-dvh flex-col relative">
      <Navbar onLinkClick={handleLinkClick} />
      <main id="main-content" className="flex-1 relative">
        <PageTransition variant="fade" duration={0.2}>
          {children}
        </PageTransition>

        {/* Marketing page transition fade overlay */}
        {fadeVisible && (
          <div
            className="fixed inset-0 z-[90] bg-[var(--bg-base)] pointer-events-none"
            style={{
              opacity: fadeOpacity,
              transition: "opacity 300ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            aria-hidden="true"
          />
        )}
      </main>
      <Footer />
    </div>
  );
}
