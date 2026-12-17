import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  HandCoins,
  PackageSearch,
  ShieldCheck,
  Search,
  ShoppingBag,
  Store,
  LineChart,
} from 'lucide-react';

import { Footer } from '@/components/landing/footer';
import { MarketingHeader } from '@/components/landing/marketing-header';
import { SmoothScroll } from '@/components/layout/smooth-scroll';

const discoveryTiles = [
  { label: 'Studio lamp', meta: 'Homeware' },
  { label: 'Travel kit', meta: 'Accessories' },
  { label: 'Desk shelf', meta: 'Furniture' },
  { label: 'Linen tote', meta: 'Bags' },
  { label: 'Ceramic set', meta: 'Kitchen' },
];

const sellerTools = ['Orders in one list', 'Reviews you can answer', 'Products in and out by CSV'];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SmoothScroll />
      <MarketingHeader isLanding />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <section className="overflow-hidden border-b border-border">
          <div className="mx-auto max-w-7xl px-6 py-12 lg:min-h-[calc(100vh-4rem)] lg:px-8 lg:py-16">
            <div className="mb-4 grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground">
                <Store className="h-4 w-4 text-primary" />
                A marketplace for independent sellers
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/marketplace"
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm"
                >
                  Browse the marketplace
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center rounded-md border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground"
                >
                  Open your stall
                </Link>
              </div>
            </div>

            <div id="features" className="grid scroll-mt-20 gap-4 lg:grid-cols-[1fr_18rem]">
              <div className="grid grid-cols-2 gap-4 md:grid-cols-6">
                <div className="col-span-2 rounded-lg border border-border bg-card p-6 md:col-span-4">
                  <h1 className="max-w-4xl text-5xl font-semibold leading-[0.95] tracking-normal text-foreground md:text-7xl">
                    Many small sellers, one good shop.
                  </h1>
                  <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
                    Shoppers browse everything in one place. Each seller looks after their own products, orders and reviews, and gets paid their share.
                  </p>
                </div>
                {discoveryTiles.map((tile, index) => (
                  <div
                    key={tile.label}
                    className={
                      index === 0
                        ? 'col-span-2 row-span-2 min-h-64 rounded-lg border border-border bg-primary p-5 text-primary-foreground'
                        : index === 1
                          ? 'col-span-2 min-h-40 rounded-lg border border-border bg-card p-5'
                          : 'col-span-2 min-h-40 rounded-lg border border-border bg-card p-5'
                    }
                  >
                    <div className="flex h-full flex-col justify-between">
                      <ShoppingBag className="h-6 w-6 text-current" />
                      <div>
                        <p className="text-xl font-semibold text-current">{tile.label}</p>
                        <p className="mt-1 text-sm text-current opacity-75">{tile.meta}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid gap-4">
                <div className="rounded-lg border border-border bg-card p-4">
                  <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Search className="h-4 w-4 text-primary" />
                    Find things quickly
                  </div>
                  <p className="text-sm leading-6 text-muted-foreground">
                    Search by name, pick a category, or sort by price and rating.
                  </p>
                </div>

                <div className="rounded-lg border border-border bg-card p-5">
                  <ShieldCheck className="mb-8 h-6 w-6 text-primary" />
                  <p className="text-sm font-semibold text-foreground">Checked before it goes live</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Admins approve new sellers and look over reviews before shoppers see them.
                  </p>
                </div>

                <div className="rounded-lg border border-border bg-card p-5">
                  <HandCoins className="mb-8 h-6 w-6 text-primary" />
                  <div className="text-4xl font-semibold text-foreground">Payouts</div>
                  <p className="mt-2 text-sm text-muted-foreground">Commission comes off each sale, and sellers see what they are owed.</p>
                </div>

                <div className="rounded-lg border border-border bg-primary p-5 text-primary-foreground">
                  <PackageSearch className="mb-8 h-6 w-6" />
                  <div className="text-4xl font-semibold">Stock</div>
                  <p className="mt-2 text-sm opacity-90">Sizes and colours each keep their own count, so nothing is sold twice.</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="grid gap-4 rounded-lg border border-border bg-card p-4 md:grid-cols-3">
                {sellerTools.map((tool) => (
                  <div key={tool} className="flex items-center gap-3 rounded-md bg-background p-4">
                    <BadgeCheck className="h-5 w-5 text-primary" />
                    <span className="text-sm font-semibold text-foreground">{tool}</span>
                  </div>
                ))}
                <div className="flex items-center gap-3 rounded-md bg-background p-4">
                  <LineChart className="h-5 w-5 text-primary" />
                  <span className="text-sm font-semibold text-foreground">Clear sales reports</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
