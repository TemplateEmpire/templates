/* DEMO_CONTENT */
/**
 * Infinite scrolling technology ticker.
 * Uses CSS-only marquee with no JavaScript runtime cost.
 */

const signals = [
  'Auth flows', 'Billing surface', 'Seeded dashboard', 'Audit log',
  'API keys', 'Webhook handling', 'Email templates', 'Compliance scaffold',
  'Setup guide', 'Dark mode',
];

export function LogoTicker() {
  return (
    <div
      className="border-y border-border/50 py-5"
    >
      <p className="mb-4 text-center text-xs font-medium uppercase tracking-wider text-muted-foreground">
        Production surfaces included
      </p>
      <div className="marquee-container mx-auto max-w-4xl overflow-hidden">
        <div className="marquee-track">
          {[...signals, ...signals].map((name, i) => (
            <span
              key={i}
              className="mx-8 inline-block whitespace-nowrap font-mono text-sm text-muted-foreground/60"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
