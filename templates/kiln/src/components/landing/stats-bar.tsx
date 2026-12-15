/* DEMO_CONTENT */
/* Replace placeholder metrics with your real numbers,
 * or delete the <StatsBar /> mount in the landing page if you do not
 * have stats to show yet. Shipping unedited fabricated metrics is a
 * legal risk for developers. */
'use client';

import { useEffect, useRef } from 'react';

const stats = [
  { value: '67', label: 'implemented features' },
  { value: '23', label: 'Lite pages' },
  { value: 'Guided', label: 'demo setup' },
  { value: 'Setup', label: 'docs included' },
];

export function StatsBar() {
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
      { rootMargin: '-40px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="border-y border-border/50 bg-muted/30 px-6 py-10 sm:px-12">
      <div
        ref={ref}
        className="animate-on-scroll mx-auto flex max-w-5xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between sm:divide-x sm:divide-border/70"
      >
        {stats.map((s) => (
          <div key={s.label} className="sm:flex-1 sm:px-8 first:sm:pl-0 last:sm:pr-0">
            <p className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {s.value}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
