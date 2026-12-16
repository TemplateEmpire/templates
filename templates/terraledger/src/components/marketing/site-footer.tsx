/* DEMO_CONTENT — Footer tagline, social links, and column headings come from
   SITE_CONFIG; the "GHG Protocol Aligned" compliance chip is an optional opt-in.
   Verify every string renders real, substantiated information before publishing. */

import Link from "next/link";
import { Leaf } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { CookieConsentTrigger } from "@/components/ui/cookie-consent";

// Build the Legal column dynamically so region-specific links only appear for
// jurisdictions the developer actually serves. Keeps the footer free of disclosures
// that don't apply to the audience.
function buildLegalLinks(): ReadonlyArray<{ label: string; href: string }> {
  const links: Array<{ label: string; href: string }> = [
    { label: "Privacy", href: "/privacy/" },
    { label: "Terms", href: "/terms/" },
    { label: "Cookies", href: "/cookie-policy/" },
    { label: "Accessibility", href: "/accessibility/" },
    { label: "GDPR", href: "/gdpr/" },
    { label: "Security", href: "/security/" },
  ];
  if (SITE_CONFIG.regions.us && SITE_CONFIG.compliance.ccpa.doNotSell) {
    links.push({ label: "Do Not Sell", href: "/do-not-sell/" });
  }
  if (SITE_CONFIG.regions.us && SITE_CONFIG.compliance.ccpa.sensitivePII) {
    links.push({ label: "Limit Sensitive Info", href: "/do-not-sell/#sensitive" });
  }
  if (
    SITE_CONFIG.regions.us &&
    SITE_CONFIG.compliance.dmca.agentName &&
    !SITE_CONFIG.compliance.dmca.agentName.startsWith("REPLACE")
  ) {
    links.push({ label: "DMCA", href: "/dmca/" });
  }
  if (SITE_CONFIG.regions.uk && SITE_CONFIG.compliance.modernSlaveryStatementUrl) {
    links.push({
      label: "Modern Slavery",
      href: SITE_CONFIG.compliance.modernSlaveryStatementUrl,
    });
  }
  return links;
}

const FOOTER_LINKS = {
  Product: [
    { label: "Features", href: "/docs/" },
    { label: "Integrations", href: "/integrations/" },
    { label: "Pricing", href: "/pricing/" },
    { label: "Changelog", href: "/changelog/" },
    { label: "Status", href: "/status/" },
  ],
  Solutions: [
    { label: "Enterprise", href: "/solutions/enterprise/" },
    { label: "Mid-Market", href: "/solutions/mid-market/" },
    { label: "Consultants", href: "/solutions/consultants/" },
  ],
  Company: [
    { label: "About", href: "/about/" },
    { label: "Blog", href: "/blog/" },
    { label: "Careers", href: "/careers/" },
    { label: "Contact", href: "/contact/" },
  ],
  Legal: buildLegalLinks(),
} as const;

const COPYRIGHT_YEAR = 2026;

export function SiteFooter() {
  const {
    companyName,
    companyNumber,
    placeOfRegistration,
    registeredAddress,
    vatNumber,
    regulator,
    regulatorNumber,
  } = SITE_CONFIG.legalEntity;
  const email = SITE_CONFIG.email.legal;

  return (
    <footer className="border-t border-border bg-surface-2">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" style={{ paddingTop: 'clamp(3rem, 6vh, 4rem)', paddingBottom: 'clamp(3rem, 6vh, 4rem)' }}>
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-6">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-2">
            <Link href="/" prefetch={false} className="flex items-center gap-2 font-bold text-lg mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Leaf className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-foreground">{SITE_CONFIG.name}</span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
              {SITE_CONFIG.tagline}
            </p>
            {/* WCAG 2.2 SC 2.5.8 Target Size — social links min-h-6 with px-1
                so each is at least 24×24 CSS px. */}
            {(SITE_CONFIG.social.twitter || SITE_CONFIG.social.linkedin || SITE_CONFIG.social.github) && (
              <div className="flex gap-3 mt-4">
                {SITE_CONFIG.social.twitter && (
                  <a href={SITE_CONFIG.social.twitter} className="inline-flex min-h-6 items-center px-1 text-muted-foreground hover:text-foreground transition-colors text-sm" aria-label="Twitter">Twitter</a>
                )}
                {SITE_CONFIG.social.linkedin && (
                  <a href={SITE_CONFIG.social.linkedin} className="inline-flex min-h-6 items-center px-1 text-muted-foreground hover:text-foreground transition-colors text-sm" aria-label="LinkedIn">LinkedIn</a>
                )}
                {SITE_CONFIG.social.github && (
                  <a href={SITE_CONFIG.social.github} className="inline-flex min-h-6 items-center px-1 text-muted-foreground hover:text-foreground transition-colors text-sm" aria-label="GitHub">GitHub</a>
                )}
              </div>
            )}
          </div>

          {/* Link columns — WCAG 2.2 SC 2.5.8 — block py-1 keeps each link ≥24×24 */}
          {(Object.entries(FOOTER_LINKS) as [string, readonly { label: string; href: string }[]][]).map(
            ([section, links]) => (
              <div key={section}>
                <h3 className="text-sm font-semibold text-foreground mb-3">{section}</h3>
                <ul className="space-y-1">
                  {links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        prefetch={false}
                        className="inline-flex min-h-6 items-center py-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                  {section === "Legal" && SITE_CONFIG.cookieConsent.enabled && (
                    <li>
                      <CookieConsentTrigger>Cookie preferences</CookieConsentTrigger>
                    </li>
                  )}
                </ul>
              </div>
            )
          )}
        </div>

        {/* Registered-entity disclosure block — UK Companies Act §82 +
            UK GDPR + most US state-privacy laws all require a clearly-
            rendered registered-entity block. Every field flows through
            SITE_CONFIG.legalEntity / email.legal. */}
        <div className="mt-12 pt-8 border-t border-border text-xs text-muted-foreground">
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
              href={`mailto:${email}`}
              className="transition-colors hover:text-foreground"
            >
              {email}
            </a>
            {SITE_CONFIG.contact.phone && (
              <>
                {" · "}
                <a
                  href={`tel:${SITE_CONFIG.contact.phone.replace(/\s/g, "")}`}
                  className="transition-colors hover:text-foreground"
                >
                  {SITE_CONFIG.contact.phone}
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

        <div className="mt-6 pt-6 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted-foreground" suppressHydrationWarning>
            &copy; {COPYRIGHT_YEAR} {companyName}. All rights reserved.
          </p>
          <div className="flex gap-4">
            {SITE_CONFIG.complianceChip && (
              <span className="text-xs text-muted-foreground">
                {SITE_CONFIG.complianceChip}
              </span>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
