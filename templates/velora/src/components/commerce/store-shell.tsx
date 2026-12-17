import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { ThemeToggle } from '@/components/layout/theme-toggle';

const navItems = [
  { href: '/shop', label: 'Shop' },
  { href: '/category/apparel', label: 'Apparel' },
  { href: '/category/home', label: 'Home' },
  { href: '/category/accessories', label: 'Accessories' },
  { href: '/cart', label: 'Cart' },
];

export function StoreShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--commerce-paper)] text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-[var(--commerce-paper)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4">
          <Link href="/" className="flex items-center gap-3 font-display text-xl font-semibold">
            <span className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <ShoppingBag className="size-4" />
            </span>
            Velora
          </Link>
          <nav aria-label="Shop" className="hidden items-center gap-5 text-sm font-medium text-muted-foreground md:flex">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-foreground">
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground" href="/checkout">
              Checkout
            </Link>
          </div>
        </div>
        <nav aria-label="Shop" className="flex gap-5 overflow-x-auto px-6 pb-3 text-sm font-medium text-muted-foreground md:hidden">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="py-1 hover:text-foreground">
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <main id="main-content" tabIndex={-1}>{children}</main>
    </div>
  );
}

