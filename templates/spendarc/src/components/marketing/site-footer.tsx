import Link from "next/link";
import { Zap } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { SITE_CONFIG } from "@/config/site";
import { CookieConsentTrigger } from "@/components/ui/cookie-consent";

// Build the Legal column dynamically so region-specific links only appear for
// jurisdictions the developer actually serves.
function buildLegalLinks(): ReadonlyArray<{ href: string; label: string }> {
  const links: Array<{ href: string; label: string }> = [
    { href: "/privacy/",        label: "Privacy Policy" },
    { href: "/terms/",          label: "Terms of Service" },
    { href: "/cookie-policy/",  label: "Cookie Policy" },
    { href: "/accessibility/",  label: "Accessibility" },
    { href: "/security/",       label: "Security" },
    { href: "/compliance/",     label: "Compliance" },
  ];
  if (SITE_CONFIG.regions.us && SITE_CONFIG.compliance.ccpa.doNotSell) {
    links.push({ href: "/do-not-sell/", label: "Do Not Sell or Share My Info" });
  }
  if (SITE_CONFIG.regions.us && SITE_CONFIG.compliance.ccpa.sensitivePII) {
    links.push({ href: "/do-not-sell/#sensitive", label: "Limit Use of My Sensitive Info" });
  }
  if (
    SITE_CONFIG.regions.us &&
    SITE_CONFIG.compliance.dmca.agentName &&
    !SITE_CONFIG.compliance.dmca.agentName.startsWith("REPLACE")
  ) {
    links.push({ href: "/dmca/", label: "DMCA / Copyright" });
  }
  if (SITE_CONFIG.regions.uk && SITE_CONFIG.compliance.modernSlaveryStatementUrl) {
    links.push({
      href: SITE_CONFIG.compliance.modernSlaveryStatementUrl,
      label: "Modern Slavery Statement",
    });
  }
  return links;
}

const FOOTER_LINKS = {
  Product: [
    { href: "/pricing/", label: "Pricing" },
    { href: "/features/virtual-cards/", label: "Virtual Cards" },
    { href: "/features/expense-management/", label: "Expenses" },
    { href: "/features/analytics/", label: "Analytics" },
    { href: "/integrations/", label: "Integrations" },
    { href: "/changelog/", label: "Changelog" },
  ],
  Solutions: [
    { href: "/solutions/startups/", label: "Startups" },
    { href: "/solutions/mid-market/", label: "Mid-Market" },
    { href: "/solutions/enterprise/", label: "Enterprise" },
  ],
  Company: [
    { href: "/about/", label: "About" },
    { href: "/blog/", label: "Blog" },
    { href: "/careers/", label: "Careers" },
    { href: "/contact/", label: "Contact" },
    { href: "/docs/", label: "Docs" },
    { href: "/status/", label: "Status" },
  ],
  Legal: buildLegalLinks(),
};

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

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" style={{ paddingTop: 'clamp(3rem, 6vh, 4rem)', paddingBottom: 'clamp(3rem, 6vh, 4rem)' }}>
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-5">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 font-bold text-foreground">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
                <Zap className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-lg">{SITE_CONFIG.name}</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">
              {SITE_CONFIG.tagline}
            </p>
            {/* Feature badges. Only name a certification that your organisation holds. */}
            <div className="mt-6 flex gap-3">
              {["SSO", "MFA", "Audit log"].map((cert, i) => (
                <span
                  key={i}
                  className="rounded border border-border px-2 py-0.5 text-xs text-muted-foreground"
                >
                  {cert}
                </span>
              ))}
            </div>
          </div>

          {/* Links — WCAG 2.2 SC 2.5.8 Target Size: inline-flex min-h-6 py-1 keeps each link ≥24×24 */}
          {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
            <div key={heading}>
              <h3 className="text-sm font-semibold text-foreground">{heading}</h3>
              <ul className="mt-4 space-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-6 items-center py-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
                {heading === "Legal" && (
                  <li>
                    <CookieConsentTrigger className="inline-flex min-h-6 items-center py-1 text-sm text-muted-foreground transition-colors hover:text-foreground">
                      Cookie preferences
                    </CookieConsentTrigger>
                  </li>
                )}
              </ul>
            </div>
          ))}
        </div>

        {/* Registered-entity disclosure block — UK Companies Act §82 +
            UK GDPR + most US state-privacy laws all require a clearly-
            rendered registered-entity block. Every field flows through
            SITE_CONFIG.legalEntity / email.legal. */}
        <div className="mt-10 border-t border-border pt-6 text-xs text-muted-foreground">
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
              className="transition-colors hover:text-foreground"
            >
              {SITE_CONFIG.contact.email}
            </a>
            {SITE_CONFIG.contact.phone && (
              <>
                {" · "}
                <a
                  href={`tel:${SITE_CONFIG.contact.phone.replace(/\s/g, "")}`}
                  className="hover:text-foreground transition-colors"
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

        <Separator className="my-6" />

        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            &copy; {SITE_CONFIG.copyrightYear} {companyName}. All rights reserved.
          </p>
          <div className="flex gap-3">
            {!["", "#", "/#"].includes(SITE_CONFIG.social.twitter) && (
              <a
                href={SITE_CONFIG.social.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-6 items-center px-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Twitter"
              >
                Twitter
              </a>
            )}
            {!["", "#", "/#"].includes(SITE_CONFIG.social.linkedin) && (
              <a
                href={SITE_CONFIG.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-6 items-center px-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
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
