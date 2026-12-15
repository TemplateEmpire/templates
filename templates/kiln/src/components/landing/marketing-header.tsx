'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { SITE_CONFIG } from '@/lib/site-config';

interface MarketingHeaderProps {
  /** When true, anchor links like #features scroll on the same page */
  isLanding?: boolean;
}

export function MarketingHeader({ isLanding = false }: MarketingHeaderProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  function handleLogoClick() {
    if (pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  const featuresHref = isLanding ? '#features' : '/#features';
  const pricingHref = isLanding ? '#pricing' : '/pricing';
  const showPricing = SITE_CONFIG.commerce.enabled &&
    SITE_CONFIG.commerce.mode === 'subscription';
  const showRegister = SITE_CONFIG.auth.allowSelfRegistration;

  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-lg">
      <div className="flex items-center justify-between px-6 py-4 sm:px-12">
        {/* Logo */}
        <Link
          href="/"
          onClick={handleLogoClick}
          className="font-display text-lg tracking-tight text-foreground"
        >
          {SITE_CONFIG.brandName}
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-3 sm:flex">
          {isLanding ? (
            <a
              href={featuresHref}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Features
            </a>
          ) : (
            <Link
              href={featuresHref}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Features
            </Link>
          )}
          {showPricing && (isLanding ? (
            <a
              href={pricingHref}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Pricing
            </a>
          ) : (
            <Link
              href={pricingHref}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Pricing
            </Link>
          ))}
          <ThemeToggle />
          <Link
            href="/login"
            className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Sign In
          </Link>
          {showRegister && (
            <Link
              href="/register"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Get Started
            </Link>
          )}
        </nav>

        {/* Mobile hamburger */}
        <div className="flex items-center gap-2 sm:hidden">
          <ThemeToggle />
          {showRegister && (
            <Link
              href="/register"
              className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Start
            </Link>
          )}
          <button
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:text-foreground"
          >
            {open ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu panel */}
      {open && (
        <nav className="flex flex-col gap-1 border-t border-border/50 px-6 pb-4 pt-2 sm:hidden">
          {isLanding ? (
            <a
              href={featuresHref}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Features
            </a>
          ) : (
            <Link
              href={featuresHref}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Features
            </Link>
          )}
          {showPricing && (isLanding ? (
            <a
              href={pricingHref}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Pricing
            </a>
          ) : (
            <Link
              href={pricingHref}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Pricing
            </Link>
          ))}
          <Link
            href="/login"
            onClick={() => setOpen(false)}
            className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Sign In
          </Link>
          {showRegister && (
            <Link
              href="/register"
              onClick={() => setOpen(false)}
              className="rounded-lg bg-primary px-3 py-2 text-center text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Get Started
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
