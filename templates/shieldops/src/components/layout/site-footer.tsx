import Link from "next/link";
import { Shield } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { ManageCookiesButton } from "@/components/ui/manage-cookies-button";

// Build the Legal column dynamically so region-specific links only appear
// for jurisdictions the developer actually serves. Keeps the footer free of
// disclosures that don't apply to the audience.
function buildLegalLinks(): ReadonlyArray<{ href: string; label: string }> {
  const links: Array<{ href: string; label: string }> = [
    { href: "/privacy/",        label: "Privacy Policy" },
    { href: "/terms/",          label: "Terms of Service" },
    { href: "/cookie-policy/",  label: "Cookie Policy" },
    { href: "/accessibility/",  label: "Accessibility" },
    { href: "/security/",       label: "Security" },
    { href: "/gdpr/",           label: "GDPR" },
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

const FOOTER_COLS = [
  {
    heading: "Product",
    links: [
      { href: "/product/threat-intel/", label: "Threat Intelligence" },
      { href: "/product/siem/",         label: "SIEM" },
      { href: "/product/soar/",         label: "SOAR" },
      { href: "/product/edr/",          label: "EDR" },
      { href: "/product/compliance/",   label: "Compliance" },
    ],
  },
  {
    heading: "Company",
    links: [
      { href: "/about/",   label: "About" },
      { href: "/careers/", label: "Careers" },
      { href: "/contact/", label: "Contact" },
      { href: "/blog/",    label: "Blog" },
      { href: "/pricing/", label: "Pricing" },
      { href: "/docs/",    label: "Documentation" },
    ],
  },
  {
    heading: "Legal",
    links: buildLegalLinks(),
  },
] as const;

export function SiteFooter() {
  const year = SITE_CONFIG.legal.year;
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
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:gap-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="flex h-7 w-7 items-center justify-center rounded-md border border-primary/30 bg-primary/10">
                <Shield className="h-4 w-4 text-primary" />
              </div>
              <span className="text-base font-semibold text-foreground">
                Shield<span className="text-primary">Ops</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              {SITE_CONFIG.description}
            </p>
            {/* DEMO_CONTENT — Framework labels reference compliance frameworks the
                platform is built to support (capability), not certifications held
                by the operator. Confirm your actual audited posture before
                publishing literal "certified" claims — unqualified SOC 2 / ISO
                27001 claims can create legal liability in regulated industries. */}
            <div className="mt-4 flex items-center gap-2">
              <span className="badge-low text-xs rounded-full px-2 py-0.5 font-mono">SOC 2-ready</span>
              <span className="badge-low text-xs rounded-full px-2 py-0.5 font-mono">ISO 27001-aligned</span>
            </div>
          </div>

          {/* Link columns — WCAG 2.2 SC 2.5.8 — block py-1.5 keeps each link ≥24×24 */}
          {FOOTER_COLS.map((col) => (
            <div key={col.heading}>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                {col.heading}
              </p>
              <ul className="space-y-1">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="inline-flex min-h-6 items-center py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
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
            {" · "}
            <a
              href={`mailto:${SITE_CONFIG.email.legal}`}
              className="transition-colors hover:text-foreground"
            >
              Legal: {SITE_CONFIG.email.legal}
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

        <div className="mt-6 border-t border-border pt-6 flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            © {year} {companyName}. All rights reserved.
          </p>
          <ManageCookiesButton />
          <p className="text-xs text-muted-foreground font-mono">
            Demo template. Sample data only.
          </p>
        </div>
      </div>
    </footer>
  );
}
