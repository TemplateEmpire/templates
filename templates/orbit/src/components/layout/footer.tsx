import Link from "next/link";
import { Zap } from "lucide-react";
import { SITE } from "@/lib/site";
import { ManageCookiesButton } from "@/components/ui/manage-cookies-button";

// Build the Legal column dynamically so region-specific links only
// appear for jurisdictions the developer actually serves. next.config.ts has
// trailingSlash: true — every internal href uses the /path/ form.
function buildLegalLinks() {
  const links: Array<{ label: string; href: string }> = [
    { label: "Privacy", href: "/privacy/" },
    { label: "Terms", href: "/terms/" },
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

const FOOTER_LINKS = {
  Product: [
    { label: "Features", href: "/features/" },
    { label: "Integrations", href: "/integrations/" },
    { label: "Pricing", href: "/pricing/" },
    { label: "Changelog", href: "/changelog/" },
  ],
  Company: [
    { label: "About", href: "/about/" },
    { label: "Blog", href: "/blog/" },
    { label: "Careers", href: "/careers/" },
    { label: "Docs", href: "/docs/" },
  ],
  Solutions: [
    { label: "Engineering", href: "/solutions/engineering/" },
    { label: "Agencies", href: "/solutions/agencies/" },
    { label: "Enterprise", href: "/solutions/enterprises/" },
  ],
};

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
  const FOOTER_GROUPS = { ...FOOTER_LINKS, Legal: legalLinks };
  // The registered-entity block above shows the legalEntity placeholder
  // verbatim (so an unedited kit is visibly broken in audit). The bottom-
  // row copyright is more visible and renders on every page — fall back
  // to SITE.legal.company there until the developer fills in legalEntity.
  const copyrightName = companyName.startsWith("REPLACE") ? SITE.legal.company : companyName;

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-deep)]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14">
        {/* Top row */}
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5 mb-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-3 group">
              <span className="flex h-6 w-6 items-center justify-center rounded bg-[var(--brand-accent-solid)] group-hover:bg-[var(--brand-accent-hover)] transition-colors">
                <Zap size={13} className="text-white" strokeWidth={2.5} />
              </span>
              <span className="font-bold text-[var(--text-primary)] tracking-tight">
                {SITE.name}
              </span>
            </Link>
            <p className="text-xs text-[var(--text-tertiary)] leading-relaxed max-w-[200px]">
              {SITE.tagline}
            </p>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_GROUPS).map(([section, links]) => (
            <div key={section}>
              <p className="text-xs font-semibold text-[var(--text-primary)] mb-3 uppercase tracking-widest">
                {section}
              </p>
              <ul className="flex flex-col gap-2">
                {links.map((link) => (
                  <li key={link.label}>
                    {link.href.startsWith("/") ? (
                      <Link
                        href={link.href}
                        className="text-xs text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="text-xs text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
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
        <div className="border-t border-[var(--border-subtle)] pt-6 mb-6 text-xs leading-relaxed text-[var(--text-tertiary)]">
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

        {/* Bottom row */}
        <div className="border-t border-[var(--border-subtle)] pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="text-xs text-[var(--text-tertiary)]">
            © {COPYRIGHT_YEAR} {copyrightName.replace(/\.$/, "")}. All rights reserved.
          </p>
          <ManageCookiesButton />
          <p className="text-xs text-[var(--text-tertiary)]">
            Built for teams who ship.
          </p>
        </div>
      </div>
    </footer>
  );
}
