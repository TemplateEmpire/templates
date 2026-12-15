/* DEMO_CONTENT */
'use client';

import { useEffect, useRef } from 'react';

interface ProofPoint {
  label: string;
  title: string;
  description: string;
}

const proofPoints: ProofPoint[] = [
  {
    label: 'First-run outcome',
    title: 'First run proves the backend works',
    description:
      'Demo mode seeds users, billing records, analytics events, API keys, webhooks, notifications, and audit entries.',
  },
  {
    label: 'Security baseline',
    title: 'Production defaults are already wired',
    description:
      'RBAC, CSRF protection, session rotation, rate limiting, validation, security headers, and audit logging ship together.',
  },
  {
    label: 'Developer proof',
    title: 'Release checks stay close',
    description:
      'Run the included verification commands after customising auth, billing, analytics, API keys, settings, webhooks, and public pages.',
  },
];

export function Testimonials() {
  const ref = useRef<HTMLDivElement>(null);
  const proofStats = [
        ['6', 'auth flows'],
        ['5', 'billing flows'],
        ['4', 'audit surfaces'],
      ];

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
    <section className="bg-muted/50 px-6 py-16 sm:px-12 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-display text-2xl tracking-tight text-foreground sm:text-3xl">
          Proof you can verify yourself
        </h2>

        <div ref={ref} className="animate-on-scroll mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-6 md:col-span-2 md:p-8">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {proofPoints[0]!.label}
              </span>
              <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-foreground">
                {proofPoints[0]!.title}
              </h3>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {proofPoints[0]!.description}
              </p>
            </div>
            <div className="mt-8 grid grid-cols-3 gap-3 text-center">
              {proofStats.map(([value, label]) => (
                <div
                  key={`${value}-${label}`}
                  className="rounded-lg border border-border/60 bg-muted/30 p-3"
                >
                  <p className="font-display text-2xl font-semibold text-foreground">{value}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {proofPoints.slice(1).map((point) => (
            <div key={point.title} className="rounded-xl border border-border bg-card p-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {point.label}
              </span>
              <h3 className="mt-3 font-display text-lg font-semibold tracking-tight text-foreground">
                {point.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {point.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
