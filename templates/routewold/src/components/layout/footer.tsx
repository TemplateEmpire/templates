import Link from "next/link";
import { Truck } from "lucide-react";
import { SITE } from "@/lib/site";
import { ManageCookiesButton } from "@/components/ui/manage-cookies-button";

const FOOTER_COLS = [
  {
    heading: "Product",
    links: [
      { label: "Features", href: "/features/" },
      { label: "Pricing", href: "/pricing/" },
      { label: "Integrations", href: "/#integrations" },
      { label: "Docs", href: "/docs/" },
    ],
  },
  {
    heading: "Solutions",
    links: [
      { label: "Trucking", href: "/solutions/trucking/" },
      { label: "Delivery", href: "/solutions/delivery/" },
      { label: "Field Service", href: "/solutions/field-service/" },
      { label: "Enterprise", href: "/enterprise/" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "/about/" },
      { label: "Blog", href: "/blog/" },
      { label: "Contact", href: "/contact/" },
      { label: "Careers", href: "/about/" },
    ],
  },
] as const;

// Build the Legal column dynamically so region-specific links only
// appear for jurisdictions the developer actually serves. next.config.ts
// has trailingSlash: true — every internal href uses the /path/ form.
function buildLegalLinks() {
  const links: Array<{ label: string; href: string }> = [
    { label: "Privacy Policy", href: "/privacy/" },
    { label: "Terms of Service", href: "/terms/" },
    { label: "Cookie Policy", href: "/cookie-policy/" },
    { label: "Accessibility", href: "/accessibility/" },
    { label: "Security", href: "/security/" },
  ];
  if (SITE.regions.us && SITE.compliance.ccpa.doNotSell) {
    links.push({ label: "Do Not Sell or Share My Info", href: "/do-not-sell/" });
  }
  if (SITE.regions.us && SITE.compliance.ccpa.sensitivePII) {
    links.push({ label: "Limit Use of My Sensitive Info", href: "/do-not-sell/#sensitive" });
  }
  if (
    SITE.regions.us &&
    SITE.compliance.dmca.agentName &&
    !SITE.compliance.dmca.agentName.startsWith("REPLACE")
  ) {
    links.push({ label: "DMCA / Copyright", href: "/dmca/" });
  }
  if (SITE.regions.uk && SITE.compliance.modernSlaveryStatementUrl) {
    links.push({
      label: "Modern Slavery Statement",
      href: SITE.compliance.modernSlaveryStatementUrl,
    });
  }
  return links;
}

// Pinned via SITE.legal.year so SSR + client renders match across the
// New Year boundary. `new Date().getFullYear()` in a client component
// would compute at hydration time but the SSR HTML carries the build-
// time year, producing a mismatch. Developer updates this string yearly.
const COPYRIGHT_YEAR = SITE.legal.year;

export function Footer() {
  const {
    companyName,
    companyNumber,
    placeOfRegistration,
    registeredAddress,
    vatNumber,
    regulator,
    regulatorNumber,
  } = SITE.legalEntity;
  const legalLinks = buildLegalLinks();
  const FOOTER_GROUPS = [
    ...FOOTER_COLS,
    { heading: "Legal", links: legalLinks },
  ];
  // The registered-entity block above shows the legalEntity placeholder
  // verbatim (so an unedited kit is visibly broken in audit). The
  // bottom-row copyright is more visible — fall back to SITE.legal.company
  // there until the developer fills in legalEntity.
  const copyrightName = companyName.startsWith("REPLACE") ? SITE.legal.company : companyName;

  return (
    <footer
      className="border-t border-[var(--border-subtle)] bg-[var(--bg-base)]"
      aria-label="Site footer"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-[var(--text-primary)] hover:text-[var(--accent-text)] transition-colors w-fit"
              aria-label={`${SITE.name} home`}
            >
              <span className="flex items-center justify-center size-8 rounded-lg bg-[var(--accent)]">
                <Truck className="size-4 text-[var(--accent-foreground)]" aria-hidden="true" />
              </span>
              <span className="font-semibold">{SITE.name}</span>
            </Link>
            <p className="mt-4 text-sm text-[var(--text-tertiary)] leading-relaxed max-w-44">
              {SITE.tagline}
            </p>
            <Link
              href="#status"
              className="mt-5 inline-flex items-center gap-2 rounded-md border border-[var(--border-subtle)] px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--text-secondary)] hover:border-[var(--border-default)] transition-colors"
            >
              <span
                aria-hidden="true"
                className="relative flex size-2 items-center justify-center"
              >
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-40" />
                <span className="relative inline-flex size-2 rounded-full bg-[var(--accent)]" />
              </span>
              All systems operational
            </Link>
          </div>

          {/* Nav columns (5th = Legal, built dynamically) */}
          {FOOTER_GROUPS.map((col) => (
            <div key={col.heading}>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--text-tertiary)] mb-4">
                {col.heading}
              </h3>
              <ul className="space-y-1">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.href.startsWith("/") ? (
                      <Link
                        href={link.href}
                        className="inline-flex min-h-[24px] items-center py-0.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="inline-flex min-h-[24px] items-center py-0.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Registered-entity disclosure block.
            UK Companies Act §82 + UK GDPR + most US state-privacy laws all
            require a clearly-rendered registered-entity block. */}
        <div className="mt-12 pt-8 border-t border-[var(--border-subtle)] text-xs leading-relaxed text-[var(--text-tertiary)]">
          <address className="not-italic">
            <span className="font-medium text-[var(--text-secondary)]">{companyName}</span>
            {companyNumber && <> · Company No. {companyNumber}</>}
            {placeOfRegistration && (
              <>
                <br />
                {placeOfRegistration}
              </>
            )}
            <br />
            {registeredAddress}
            <br />
            <a
              href={`mailto:${SITE.contact.email}`}
              className="hover:text-[var(--text-secondary)] transition-colors"
            >
              {SITE.contact.email}
            </a>
            {SITE.contact.phone && (
              <>
                {" · "}
                <a
                  href={`tel:${SITE.contact.phone.replace(/\s/g, "")}`}
                  className="hover:text-foreground transition-colors"
                >
                  {SITE.contact.phone}
                </a>
              </>
            )}
            {vatNumber && <> · VAT {vatNumber}</>}
            {regulator && (
              <>
                <br />
                <span>
                  Regulated by {regulator}
                  {regulatorNumber && ` (No. ${regulatorNumber})`}
                </span>
              </>
            )}
          </address>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-8 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-[var(--text-tertiary)]">
            © {COPYRIGHT_YEAR} {copyrightName}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <ManageCookiesButton />
          </div>
        </div>
      </div>
    </footer>
  );
}
