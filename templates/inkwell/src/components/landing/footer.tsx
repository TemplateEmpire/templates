/* DEMO_CONTENT - Footer links resolve to real Lite routes. See CUSTOMIZATION.md section 10. */
import Link from 'next/link';
import { SITE_CONFIG } from '@/lib/site-config';

const nav = {
  Product: [
    { label: 'Features', href: '/#features' },
  ],
  Resources: [
    { label: 'Blog', href: '/blog' },
    { label: 'API Docs', href: '/api/docs' },
  ],
};

export function Footer() {
  // Region-conditional legal links — DMCA + Do-not-sell render only when the
  // developer ships to the US. Modern Slavery Statement renders only when the
  // developer has populated the URL (UK Modern Slavery Act §54 — required for
  // companies with turnover ≥ £36m, voluntary otherwise).
  const legalLinks: Array<{ label: string; href: string }> = [
    { label: 'Privacy', href: '/privacy' },
    { label: 'Terms', href: '/terms' },
    { label: 'Cookie Policy', href: '/cookie-policy' },
    { label: 'Accessibility', href: '/accessibility' },
  ];
  if (SITE_CONFIG.regions.us) {
    legalLinks.push(
      { label: 'DMCA', href: '/dmca' },
      { label: 'Do Not Sell', href: '/do-not-sell' },
    );
  }
  if (SITE_CONFIG.compliance.modernSlaveryStatementUrl) {
    legalLinks.push({
      label: 'Modern Slavery Statement',
      href: SITE_CONFIG.compliance.modernSlaveryStatementUrl,
    });
  }

  const entity = SITE_CONFIG.legalEntity;
  const navColumns = nav;

  return (
    <footer className="border-t border-border px-6 py-12 sm:px-12">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 sm:grid-cols-4">
        {/* Brand */}
        <div className="col-span-2 sm:col-span-1">
          <span className="font-display text-lg text-foreground">
            {SITE_CONFIG.brandName}
          </span>
          <p className="mt-2 text-sm text-muted-foreground">
            A database-backed publishing workspace for content sites.
          </p>
        </div>

        {/* Nav columns */}
        {Object.entries(navColumns).map(([heading, links]) => (
          <div key={heading}>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {heading}
            </p>
            <ul className="space-y-2">
              {links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-foreground/70 transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {/* Legal column — region-conditional */}
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Legal
          </p>
          <ul className="space-y-2">
            {legalLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="text-sm text-foreground/70 transition-colors hover:text-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Registered legal entity block — UK Companies Act §82 / EU GDPR transparency. */}
      <div className="mx-auto mt-10 max-w-6xl border-t border-border pt-6 text-xs text-muted-foreground">
        <p className="leading-relaxed">
          &copy; {new Date().getFullYear()} {entity.companyName}. All rights reserved.
        </p>
        <p className="mt-1 leading-relaxed">
          {entity.companyName} is registered in {entity.placeOfRegistration} (company number {entity.companyNumber}).
          Registered office: {entity.registeredAddress}.
          {entity.vatNumber ? ` VAT registration number: ${entity.vatNumber}.` : ''}
        </p>
      </div>
    </footer>
  );
}
