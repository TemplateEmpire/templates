/* DEMO_CONTENT */
/* Replace before shipping publicly. See CUSTOMIZATION.md section 6. */
'use client';

import { useEffect, useRef } from 'react';

const steps = [
  {
    number: '1',
    title: 'Clone & configure',
    description:
      'Pull the repo, set your environment variables, and connect your Stripe account. Five minutes to a running app.',
  },
  {
    number: '2',
    title: 'Customise your product',
    description:
      'Swap colours, add your logo, and tweak the dashboard layout. Every component is cleanly separated and documented.',
  },
  {
    number: '3',
    title: 'Ship & scale',
    description:
      'Ship to any Node.js host or container platform. Auth, billing, and analytics are production-ready from day one.',
  },
];

export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          el.classList.add('is-visible');
          observer.disconnect();
        }
      },
      { rootMargin: '-60px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="px-6 py-16 sm:px-12 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <h2 className="font-display text-2xl tracking-tight text-foreground sm:text-3xl">
          How it works
        </h2>
        <p className="mt-2 text-muted-foreground">
          From zero to production in three steps.
        </p>

        <div
          ref={ref}
          className="animate-on-scroll mt-12 grid gap-8 sm:grid-cols-3"
        >
          {steps.map((step) => (
            <div key={step.number} className="relative pl-12">
              <span className="absolute left-0 top-0 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                {step.number}
              </span>
              <h3 className="text-base font-semibold text-foreground">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
