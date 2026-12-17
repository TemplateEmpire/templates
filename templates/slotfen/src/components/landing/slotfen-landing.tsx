import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/landing/footer';
import { MarketingHeader } from '@/components/landing/marketing-header';
import { SmoothScroll } from '@/components/layout/smooth-scroll';

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;

const slotMatrix = [
  ['09:00', 'Taken', false],
  ['10:30', 'Open', true],
  ['12:00', 'Open', true],
  ['13:30', 'Held', false],
  ['15:00', 'Open', true],
  ['16:30', 'Open', true],
] as const;

const mobileSlots = [
  { time: '10:30', label: '45 min consult', detail: 'By video or phone' },
  { time: '12:00', label: 'Strategy review', detail: 'Two rooms free' },
  { time: '15:00', label: 'Onboarding call', detail: 'Reminder the day before' },
] as const;

const sideSections = [
  ['Change your mind', 'Clients can move or cancel a booking themselves, up to the cut-off you set.'],
  ['No double bookings', 'Every slot is checked again as it is booked, so two people never get the same one.'],
  ['Any time zone', 'You see your hours, your client sees theirs, and the calendar invite matches both.'],
  ['Reminders', 'Confirmations and reminders go out by email with a calendar file attached.'],
] as const;

export function SlotfenLanding() {
  return (
    <div className="min-h-screen overflow-hidden bg-background text-foreground">
      <SmoothScroll />
      <MarketingHeader isLanding />

      <main id="main-content" tabIndex={-1}>
        <div className="sticky top-[69px] z-40 border-b border-border bg-background/92 px-6 py-3 backdrop-blur sm:px-12">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-muted-foreground">
              Next free slot: <span className="font-semibold text-foreground">Today, 10:30</span>
            </p>
            <Button asChild size="sm" variant="glow">
              <Link href="/book">Book a slot</Link>
            </Button>
          </div>
        </div>

        <section className="relative px-6 py-8 sm:px-12 lg:py-10">
          <div className="absolute inset-0 -z-10 bg-[image:var(--slotfen-hero-glow)]" />
          <div className="mx-auto max-w-7xl">
            <div className="mb-7 grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <p className="text-sm font-semibold uppercase text-primary">Online booking for small teams</p>
                <h1 className="mt-3 max-w-4xl font-display text-4xl font-semibold leading-tight sm:text-6xl">
                  Let clients book the time that suits you both.
                </h1>
              </div>
              <div className="rounded-2xl border border-border bg-card p-4 text-sm shadow-sm">
                <p className="font-semibold">Three steps</p>
                <p className="mt-1 text-muted-foreground">Pick a service, pick a time, confirm</p>
              </div>
            </div>

            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_360px]">
              <section className="rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-6">
                <div className="flex flex-col gap-4 border-b border-border pb-5 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase text-muted-foreground">Live availability</p>
                    <h2 className="mt-1 font-display text-3xl font-semibold">Consultation calendar</h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {['Consult', 'Onboarding', 'Review'].map((service, index) => (
                      <span
                        key={service}
                        className={`rounded-full border px-3 py-1 text-sm font-medium ${index === 0 ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background'}`}
                      >
                        {service}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 hidden gap-3 md:grid md:grid-cols-5">
                  {weekDays.map((day, index) => (
                    <div key={day} className="rounded-2xl border border-border bg-muted p-4">
                      <p className="font-display text-2xl font-semibold">{day}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{10 + index} May</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 hidden grid-cols-3 gap-3 md:grid">
                  {slotMatrix.map(([time, status, open]) => (
                    <div
                      key={time}
                      className={`rounded-2xl border p-5 text-left ${open ? 'border-primary bg-[image:var(--slotfen-slot-sheen)]' : 'border-border bg-muted text-muted-foreground'}`}
                    >
                      <span className="font-display text-3xl font-semibold">{time}</span>
                      <span className="mt-8 block text-sm">{status}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 space-y-3 md:hidden">
                  {mobileSlots.map((slot) => (
                    <div
                      key={slot.time}
                      className="w-full rounded-2xl border border-primary bg-[image:var(--slotfen-slot-sheen)] p-4 text-left"
                    >
                      <span className="flex items-center justify-between gap-4">
                        <span className="font-display text-3xl font-semibold">{slot.time}</span>
                        <span className="rounded-full bg-card px-3 py-1 text-xs font-semibold text-primary">Open</span>
                      </span>
                      <span className="mt-4 block font-medium">{slot.label}</span>
                      <span className="mt-1 block text-sm text-muted-foreground">{slot.detail}</span>
                    </div>
                  ))}
                </div>
              </section>

              <aside id="features" className="grid gap-4">
                {sideSections.map(([title, copy], index) => (
                  <section key={title} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-display text-xl font-semibold">{title}</p>
                      <span className="rounded-full bg-muted px-3 py-1 font-mono text-xs text-muted-foreground">
                        0{index + 1}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">{copy}</p>
                  </section>
                ))}
              </aside>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="border-y border-border bg-muted/40 px-6 py-10 sm:px-12">
          <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-3">
            {[
              ['3', 'steps from service to confirmation'],
              ['24/7', 'booking, even while you are closed'],
              ['1', 'calendar for the whole team'],
            ].map(([value, label]) => (
              <div key={label} className="rounded-2xl border border-border bg-background p-6">
                <p className="font-display text-4xl font-semibold">{value}</p>
                <p className="mt-2 text-sm text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
