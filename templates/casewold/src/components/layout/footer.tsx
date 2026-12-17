import Link from "next/link";
import { Scale } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";
import { ManageCookiesButton } from "@/components/ui/manage-cookies-button";

// Pinned via SITE_CONFIG.legal.year so SSR + client renders match across the
// New Year boundary. `new Date().getFullYear()` in a client component would
// compute at hydration time but the SSR HTML carries the build-time year,
// producing a mismatch. Developer updates the string yearly.
const COPYRIGHT_YEAR = SITE_CONFIG.legal.year;

// Build the Legal column dynamically so region-specific links only appear
// for jurisdictions the developer actually serves.
function buildLegalLinks() {
  const links: Array<{ label: string; href: string }> = [
    { label: "Privacy Policy", href: "/privacy/" },
    { label: "Terms of Service", href: "/terms/" },
    { label: "Cookie Policy", href: "/cookie-policy/" },
    { label: "Accessibility", href: "/accessibility/" },
  ];
  if (SITE_CONFIG.regions.us && SITE_CONFIG.compliance.ccpa.doNotSell) {
    links.push({ label: "Do Not Sell or Share My Info", href: "/do-not-sell/" });
  }
  if (SITE_CONFIG.regions.us && SITE_CONFIG.compliance.ccpa.sensitivePII) {
    links.push({ label: "Limit Use of My Sensitive Info", href: "/do-not-sell/#sensitive" });
  }
  if (
    SITE_CONFIG.regions.us &&
    SITE_CONFIG.compliance.dmca.agentName &&
    !SITE_CONFIG.compliance.dmca.agentName.startsWith("REPLACE")
  ) {
    links.push({ label: "DMCA / Copyright", href: "/dmca/" });
  }
  if (SITE_CONFIG.regions.uk && SITE_CONFIG.compliance.modernSlaveryStatementUrl) {
    links.push({
      label: "Modern Slavery Statement",
      href: SITE_CONFIG.compliance.modernSlaveryStatementUrl,
    });
  }
  return links;
}

const FOOTER_LINKS = {
  Product: [
    { label: "Features", href: "/#features" },
    { label: "Pricing", href: "/pricing/" },
    { label: "Security", href: "/security/" },
    { label: "Blog", href: "/blog/" },
  ],
  Company: [
    { label: "About", href: "/about/" },
    { label: "Contact", href: "/contact/" },
  ],
  Legal: buildLegalLinks(),
};

export function Footer() {
  const {
    companyName,
    companyNumber,
    placeOfRegistration,
    registeredAddress,
    vatNumber,
    regulator,
    regulatorNumber,
  } = SITE_CONFIG.legalEntity;

  const copyrightName = companyName.startsWith("REPLACE")
    ? SITE_CONFIG.legal.company
    : companyName;

  return (
    <footer className="border-t border-tint/8 bg-(--bg-deep) relative">
      <div
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-px w-3/4 bg-gradient-to-r from-transparent via-(--brand-accent)/20 to-transparent"
        aria-hidden="true"
      />
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        {/* Top row */}
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-(--brand-accent) shadow-[0_0_12px_var(--brand-glow)]">
                <Scale className="h-4 w-4 text-(--on-accent)" strokeWidth={2.5} />
              </div>
              <span className="text-base font-bold">
                {SITE_CONFIG.name}
                <span className="text-(--brand-accent-text)">.</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-[180px]">
              {SITE_CONFIG.tagline}
            </p>
          </div>

          {Object.entries(FOOTER_LINKS).map(([category, links]) => (
            <div key={category}>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                {category}
              </p>
              <ul className="flex flex-col gap-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    {link.href.startsWith("/") && !link.href.includes("#") ? (
                      <Link
                        href={link.href}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
                {category === "Legal" && (
                  <li>
                    <ManageCookiesButton />
                  </li>
                )}
              </ul>
            </div>
          ))}
        </div>

        {/* Registered-entity disclosure block — UK CA §82 + UK GDPR + US state-privacy */}
        <div className="mt-12 border-t border-tint/8 pt-8 text-xs text-muted-foreground">
          <address className="not-italic leading-relaxed">
            <span className="font-medium text-foreground">{companyName}</span>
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
              href={`mailto:${SITE_CONFIG.contact.email}`}
              className="hover:text-foreground transition-colors"
            >
              {SITE_CONFIG.contact.email}
            </a>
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
        <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4 border-t border-tint/8 pt-8">
          <p className="text-xs text-muted-foreground">
            &copy; {COPYRIGHT_YEAR} {copyrightName}. All rights reserved.
          </p>
          {/* WCAG 2.2 SC 2.5.8 Target Size — discrete links must be ≥24×24 px */}
          <div className="flex items-center gap-3">
            {SITE_CONFIG.social.twitter && (
              <a
                href={SITE_CONFIG.social.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-6 min-w-6 items-center px-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Twitter"
              >
                Twitter
              </a>
            )}
            {SITE_CONFIG.social.github && (
              <a
                href={SITE_CONFIG.social.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-6 min-w-6 items-center px-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                aria-label="GitHub"
              >
                GitHub
              </a>
            )}
            {SITE_CONFIG.social.linkedin && (
              <a
                href={SITE_CONFIG.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-6 min-w-6 items-center px-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                aria-label="LinkedIn"
              >
                LinkedIn
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
