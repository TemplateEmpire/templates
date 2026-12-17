"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Megaphone,
  Package,
  Settings,
  ShoppingCart,
  Users,
} from "lucide-react";

const COLLAPSE_KEY = "noir-sidebar-collapsed";

const navItems = [
  { href: "/dashboard/", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/orders/", label: "Orders", icon: ShoppingCart },
  { href: "/dashboard/products/", label: "Products", icon: Package },
  { href: "/dashboard/customers/", label: "Customers", icon: Users },
  { href: "/dashboard/analytics/", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/campaigns/", label: "Campaigns", icon: Megaphone },
  { href: "/dashboard/settings/", label: "Settings", icon: Settings },
] as const;

function getStoredCollapsed(): boolean {
  try {
    return window.localStorage.getItem(COLLAPSE_KEY) === "true";
  } catch {
    return false;
  }
}

export function DashboardSidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  // Read the saved width after hydration so the first render matches the server.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCollapsed(getStoredCollapsed());
  }, []);

  function toggle() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(COLLAPSE_KEY, String(next));
      } catch {
        /* noop */
      }
      return next;
    });
  }

  return (
    <aside
      data-collapsed={collapsed || undefined}
      className="group/sidebar z-20 flex w-full shrink-0 flex-col border-b border-border bg-background/90 backdrop-blur-xl transition-[width] duration-300 ease-[var(--ease-luxury)] lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:border-r lg:border-b-0 lg:data-[collapsed]:w-[4.5rem]"
    >
      {/* Brand */}
      <div className="hidden h-16 items-center gap-3 border-b border-border px-4 lg:flex">
        <Link href="/" className="flex items-center gap-3 overflow-hidden">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-card/55 text-[11px] font-bold tracking-wider text-primary">
            N
          </span>
          <span
            className="whitespace-nowrap text-sm font-semibold text-foreground transition-opacity duration-200 lg:group-data-[collapsed]/sidebar:opacity-0 lg:group-data-[collapsed]/sidebar:w-0"
          >
            Noir Admin
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="overflow-x-auto py-2 lg:flex-1 lg:overflow-y-auto lg:py-4" aria-label="Dashboard navigation">
        <ul className="flex w-max gap-1 px-3 lg:grid lg:w-auto">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
                  }`}
                >
                  <Icon size={18} className="shrink-0" />
                  <span className="whitespace-nowrap transition-opacity duration-200 lg:group-data-[collapsed]/sidebar:opacity-0 lg:group-data-[collapsed]/sidebar:w-0 lg:group-data-[collapsed]/sidebar:overflow-hidden">
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Collapse toggle */}
      <div className="hidden border-t border-border p-3 lg:block">
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="flex w-full min-h-11 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:bg-card/60 hover:text-foreground"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          <span className="whitespace-nowrap transition-opacity duration-200 lg:group-data-[collapsed]/sidebar:opacity-0 lg:group-data-[collapsed]/sidebar:w-0 lg:group-data-[collapsed]/sidebar:overflow-hidden">
            Collapse
          </span>
        </button>
      </div>
    </aside>
  );
}
