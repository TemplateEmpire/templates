import Link from "next/link";
import Image from "next/image";
import { CheckCircle, Shield } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { brandWordmark } from "@/lib/utils";
import { CookieConsentTrigger } from "@/components/ui/cookie-consent";

const WORDMARK = brandWordmark(SITE_CONFIG.name);

// Build the Legal column dynamically so region-specific links only appear
// for jurisdictions the developer actually serves. Keeps the footer free of
// disclosures that don't apply to the audience.
function buildLegalLinks() {
  const links: Array<{ label: string; href: string }> = [
    { label: "Privacy Policy", href: "/privacy/" },
    { label: "Terms of Service", href: "/terms/" },
    { label: "Cookie Policy", href: "/cookie-policy/" },
    { label: "Accessibility", href: "/accessibility/" },
    { label: "HIPAA Notice", href: "/hipaa/" },
    { label: "Security", href: "/security/" },
  ];
  // California / Connecticut / Colorado / Texas / others require a "Do
  // Not Sell or Share My Personal Information" link in the footer when
  // the business sells or shares PII for cross-context behavioural ads.
  if (SITE_CONFIG.regions.us && SITE_CONFIG.compliance.ccpa.doNotSell) {
    links.push({ label: "Do Not Sell or Share My Info", href: "/do-not-sell/" });
  }
  // CPRA: separate link required when collecting sensitive PII (PHI is
  // sensitive PII under CPRA).
  if (SITE_CONFIG.regions.us && SITE_CONFIG.compliance.ccpa.sensitivePII) {
    links.push({ label: "Limit Use of My Sensitive Info", href: "/do-not-sell/#sensitive" });
  }
  // 17 USC §512(c)(2) — DMCA Designated Agent contact reachable from
  // the public footer when the site hosts user-uploaded content.
  // The kit ships no UGC; toggle on if you add it.
  if (
    SITE_CONFIG.regions.us &&
    SITE_CONFIG.compliance.dmca.agentName &&
    !SITE_CONFIG.compliance.dmca.agentName.startsWith("REPLACE")
  ) {
    links.push({ label: "DMCA / Copyright", href: "/dmca/" });
  }
  // UK Modern Slavery Act 2015 §54 — turnover >£36M.
  if (SITE_CONFIG.regions.uk && SITE_CONFIG.compliance.modernSlaveryStatementUrl) {
    links.push({
      label: "Modern Slavery Statement",
      href: SITE_CONFIG.compliance.modernSlaveryStatementUrl,
    });
  }
  return links;
}

const FOOTER_LINKS = [
  {
    heading: "Platform",
    links: [
      { label: "Scheduling", href: "/features/scheduling/" },
      { label: "Patient Portal", href: "/features/patient-portal/" },
      { label: "Health Metrics", href: "/features/health-metrics/" },
      { label: "PHI Security", href: "/features/phi-security/" },
      { label: "Docs", href: "/docs/" },
    ],
  },
  {
    heading: "Solutions",
    links: [
      { label: "Clinics", href: "/solutions/clinics/" },
      { label: "Hospitals", href: "/solutions/hospitals/" },
      { label: "Enterprise", href: "/solutions/enterprise/" },
      { label: "Telehealth", href: "/solutions/telehealth/" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "/about/" },
      { label: "Blog", href: "/blog/" },
      { label: "Contact", href: "/contact/" },
      { label: "Careers", href: "/careers/" },
    ],
  },
] as const;

// Pinned via SITE_CONFIG.legal.year so SSR + client renders match across the
// New Year boundary. `new Date().getFullYear()` in a client component would
// compute at hydration time but the SSR HTML carries the build-time year,
// producing a mismatch. Developer updates the string yearly.
const COPYRIGHT_YEAR = SITE_CONFIG.legal.year;

export function SiteFooter() {
  const {
    companyName,
    companyNumber,
    placeOfRegistration,
    registeredAddress,
    vatNumber,
    regulator,
    regulatorNumber,
    contact,
  } = SITE_CONFIG.legalEntity;
  const legalLinks = buildLegalLinks();

  // The registered-entity disclosure block below shows the legalEntity
  // placeholder verbatim (so an unedited kit is visibly broken in audit).
  // The bottom-row copyright is more visible — fall back to the marketing
  // brand name (SITE_CONFIG.legal.company) until the developer fills in
  // legalEntity.
  const copyrightName = companyName.startsWith("REPLACE")
    ? SITE_CONFIG.legal.company
    : companyName;

  return (
    <footer className="bg-muted/50 dark:bg-card text-muted-foreground border-t border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top section */}
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5" style={{ paddingTop: "clamp(3rem, 6vh, 4rem)", paddingBottom: "clamp(3rem, 6vh, 4rem)" }}>
          {/* Logo + tagline */}
          <div className="col-span-2 md:col-span-1">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-foreground hover:opacity-80 transition-opacity"
              aria-label={`${SITE_CONFIG.name}: Home`}
            >
              <Image src="/logo.png" alt="" width={32} height={32} className="h-8" style={{ width: "auto" }} aria-hidden="true" />
              <span className="text-xl font-bold tracking-tight">
                {WORDMARK.lead}<span className="text-primary">{WORDMARK.accent}</span>
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground max-w-[14rem]">
              Clinical-grade telehealth for modern care teams. Built for trust.
            </p>
          </div>

          {/* Static link columns */}
          {FOOTER_LINKS.map(({ heading, links }) => (
            <div key={heading}>
              <h2 className="text-sm font-semibold text-foreground tracking-wide mb-4">
                {heading}
              </h2>
              <ul className="space-y-3">
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="inline-flex min-h-6 items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Legal column — built dynamically from SITE_CONFIG.regions/compliance */}
          <div>
            <h2 className="text-sm font-semibold text-foreground tracking-wide mb-4">
              Legal
            </h2>
            <ul className="space-y-3">
              {legalLinks.map(({ label, href }) => (
                <li key={label}>
                  {href.startsWith("/") ? (
                    <Link
                      href={href}
                      className="inline-flex min-h-6 items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {label}
                    </Link>
                  ) : (
                    <a
                      href={href}
                      className="inline-flex min-h-6 items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {label}
                    </a>
                  )}
                </li>
              ))}
              <li>
                <CookieConsentTrigger className="inline-flex min-h-6 items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Cookie preferences
                </CookieConsentTrigger>
              </li>
            </ul>
          </div>
        </div>

        {/* Registered-entity disclosure block.
            UK Companies Act §82 + UK GDPR + most US state-privacy laws all
            require a clearly-rendered registered-entity block. Every field
            flows through SITE_CONFIG.legalEntity (contact.email for the address block). */}
        <div className="border-t border-border pt-8 text-xs text-muted-foreground">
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
              href={`mailto:${contact.email}`}
              className="hover:text-foreground transition-colors"
            >
              {contact.email}
            </a>
            {contact.phone && (
              <>
                {" · "}
                <a
                  href={`tel:${contact.phone.replace(/\s/g, "")}`}
                  className="hover:text-foreground transition-colors"
                >
                  {contact.phone}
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
        <div className="flex flex-col gap-4 border-t border-border py-8 mt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            © {COPYRIGHT_YEAR} {copyrightName}. All rights reserved.
          </p>

          {/* Trust badges — gated by SITE_CONFIG.compliance flags */}
          {(SITE_CONFIG.compliance.hipaaEnabled || SITE_CONFIG.compliance.soc2Enabled) && (
            <div className="flex flex-wrap items-center gap-3">
              {SITE_CONFIG.compliance.hipaaEnabled && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary dark:border-primary bg-primary/10 dark:bg-primary/40 px-3 py-1 text-xs font-medium text-primary dark:text-primary">
                  <Shield className="h-3 w-3" aria-hidden="true" />
                  HIPAA Compliant
                </span>
              )}
              {SITE_CONFIG.compliance.soc2Enabled && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary dark:border-primary bg-primary/10 dark:bg-primary/40 px-3 py-1 text-xs font-medium text-primary dark:text-primary">
                  <CheckCircle className="h-3 w-3" aria-hidden="true" />
                  SOC 2 Type II
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
