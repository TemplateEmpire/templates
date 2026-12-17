import Link from 'next/link';
import { CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/landing/footer';
import { MarketingHeader } from '@/components/landing/marketing-header';

export function BookingShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <MarketingHeader isLanding />
      <div className="sticky top-[69px] z-40 border-b border-border bg-background/92 px-6 py-3 backdrop-blur sm:px-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarDays className="size-4 text-primary" />
            <span>Public booking page - no account required</span>
          </div>
          <Button asChild size="sm">
            <Link href="/book">Book a slot</Link>
          </Button>
        </div>
      </div>
      <main id="main-content" tabIndex={-1}>{children}</main>
      <Footer />
    </div>
  );
}
