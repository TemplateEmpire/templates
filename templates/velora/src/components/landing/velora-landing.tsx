import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/landing/footer';
import { MarketingHeader } from '@/components/landing/marketing-header';
import { SmoothScroll } from '@/components/layout/smooth-scroll';

const departments = [
  { label: 'Everything', href: '/shop' },
  { label: 'Apparel', href: '/category/apparel' },
  { label: 'Home', href: '/category/home' },
  { label: 'Accessories', href: '/category/accessories' },
] as const;

const heroProducts = [
  { slug: 'merino-travel-wrap', name: 'Merino travel wrap', category: 'Apparel', price: '$128', note: 'Soft enough for a long flight' },
  { slug: 'ceramic-pour-over-set', name: 'Ceramic pour-over set', category: 'Home', price: '$84', note: 'Dripper, carafe and cup' },
  { slug: 'linen-market-tote', name: 'Linen market tote', category: 'Accessories', price: '$42', note: 'Room for the weekly shop' },
] as const;

const reviews = [
  'It arrived in two days and looks better than the photos.',
  'The tote has done a year of market runs and still looks new.',
  'Sizing was spot on, and returning the second one was easy.',
] as const;

const heroMetrics = [
  ['Delivery', '2 days', 'Tracked to your door'],
  ['Returns', '30 days', 'Free from the UK'],
  ['Repairs', '2 years', 'On every product'],
] as const;

const heroLabel = 'New season, small batches';

const primaryCta = { href: '/shop', label: 'Shop the collection' };
const secondaryCta = { href: '/cart', label: 'View your bag' };

const merchandisingCards = [
  {
    title: 'Choose your version',
    body: 'Pick a size and colour and see straight away what is in stock and what it costs.',
  },
  {
    title: 'Honest stock levels',
    body: 'We tell you when there are only a few left, and when the next batch is due.',
  },
  {
    title: 'Check out as a guest',
    body: 'Enter your address, pay and get your confirmation by email. No account needed.',
  },
] as const;

export function VeloraLanding() {
  return (
    <div className="min-h-screen overflow-hidden bg-background text-foreground">
      <SmoothScroll />
      <MarketingHeader isLanding />

      <main id="main-content" tabIndex={-1}>
        <section className="relative border-b border-border/70 px-4 py-4 sm:px-8 lg:min-h-[calc(100svh-8rem)] lg:px-12 lg:py-5">
          <div className="absolute inset-0 -z-10 bg-[image:var(--velora-hero-glow)]" />
          <div className="mx-auto flex max-w-7xl flex-col lg:min-h-[calc(100svh-10.5rem)]">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <p className="text-sm font-semibold uppercase text-primary">{heroLabel}</p>
                <h1 className="mt-3 max-w-3xl font-display text-3xl font-semibold leading-tight text-foreground sm:text-4xl 2xl:text-5xl">
                  Things for home and travel that you will keep for years.
                </h1>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" variant="glow">
                  <Link href={primaryCta.href}>{primaryCta.label}</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href={secondaryCta.href}>{secondaryCta.label}</Link>
                </Button>
              </div>
            </div>

            <div className="mt-5 grid flex-1 gap-3 md:grid-cols-[180px_minmax(0,1fr)] xl:grid-cols-[180px_minmax(0,1fr)_260px]">
              <aside className="hidden rounded-2xl border border-border bg-card p-3 shadow-sm md:block">
                <p className="text-xs font-semibold uppercase text-muted-foreground">Departments</p>
                <nav aria-label="Departments" className="mt-3 space-y-2">
                  {departments.map((department, index) => (
                    <Link
                      key={department.href}
                      href={department.href}
                      className={`block rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${index === 0 ? 'border-primary bg-primary text-primary-foreground hover:bg-primary/90' : 'border-border bg-background hover:bg-muted'}`}
                    >
                      {department.label}
                    </Link>
                  ))}
                </nav>
                <div className="mt-3 rounded-xl border border-border bg-muted p-3">
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Just restocked</p>
                  <p className="mt-3 text-sm font-medium">The pour-over set is back in cream and charcoal.</p>
                  <p className="mt-2 text-xs text-muted-foreground">Ships tomorrow</p>
                </div>
              </aside>

              <section id="features" className="grid gap-3 sm:grid-cols-3">
                {heroProducts.map((product, index) => (
                  <article
                    key={product.slug}
                    className={`group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm ${index > 0 ? 'hidden sm:flex' : ''}`}
                  >
                    <div className="relative min-h-52 flex-1 overflow-hidden">
                      <Image
                        src={`/products/${product.slug}.svg`}
                        alt=""
                        fill
                        unoptimized
                        priority
                        className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
                      />
                      <span className="absolute right-3 top-3 rounded-full bg-background px-3 py-1 text-sm font-semibold text-primary shadow-sm">
                        {product.price}
                      </span>
                    </div>
                    <div className="p-4">
                      <p className="text-xs font-semibold uppercase text-muted-foreground">{product.category}</p>
                      <h2 className="mt-1 font-display text-xl font-semibold">
                        <Link href={`/shop/${product.slug}`} className="after:absolute after:inset-0">
                          {product.name}
                        </Link>
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">{product.note}</p>
                    </div>
                  </article>
                ))}
              </section>

              <aside className="hidden space-y-3 xl:block">
                <section className="rounded-2xl border border-border bg-surface-dark p-4 text-sidebar-foreground shadow-sm">
                  <p className="text-xs font-semibold uppercase text-sidebar-foreground/60">Good to know</p>
                  <div className="mt-4 space-y-2">
                    {heroMetrics.map(([label, value, delta]) => (
                      <div key={label} className="rounded-xl border border-sidebar-border bg-sidebar-accent p-3">
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-sm text-sidebar-foreground/70">{label}</span>
                          <span className="font-display text-2xl font-semibold">{value}</span>
                        </div>
                        <p className="mt-2 text-xs text-sidebar-foreground/80">{delta}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </aside>
            </div>
          </div>
        </section>

        <section id="merchandising" className="border-b border-border bg-muted/40 px-6 py-12 sm:px-12">
          <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1fr_1fr_1fr]">
            {merchandisingCards.map((item) => (
              <div key={item.title} className="rounded-2xl border border-border bg-background p-6">
                <p className="font-display text-xl font-semibold">{item.title}</p>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {item.body}
                </p>
              </div>
            ))}
            <div className="rounded-2xl border border-border bg-background p-6">
              <p className="font-display text-xl font-semibold">What customers could say</p>
              <div className="mt-4 space-y-3">
                {reviews.map((review) => (
                  <blockquote key={review} className="rounded-xl bg-muted p-4 text-sm leading-6">
                    “{review}”
                  </blockquote>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
