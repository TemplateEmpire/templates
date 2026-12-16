import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { NAV_LINKS, SITE_CONFIG } from "@/lib/site";
import { ManageCookiesButton } from "@/components/ui/manage-cookies-button";

// Build the Legal column dynamically so region-specific links only appear
// for jurisdictions the developer actually serves. next.config.ts has
// trailingSlash: true — every internal href uses the /path/ form.
function buildLegalLinks() {
  const links: Array<{ href: string; label: string }> = [
    { href: "/privacy/", label: "Privacy Policy" },
    { href: "/terms/", label: "Terms of Service" },
    { href: "/cookie-policy/", label: "Cookie Policy" },
    { href: "/accessibility/", label: "Accessibility" },
    { href: "/security/", label: "Security" },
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

const productLinks = [
  { href: "/pricing/", label: "Pricing" },
  { href: "/about/", label: "About Us" },
  { href: "/blog/", label: "Blog" },
  { href: "/docs/", label: "Documentation" },
  { href: "/dashboard/", label: "Dashboard Demo" },
];

// Pinned via SITE_CONFIG.legal.year so SSR + client renders match across
// the New Year boundary. `new Date().getFullYear()` in a client component
// would compute at hydration time but the SSR HTML carries the build-time
// year, producing a mismatch. Developer updates this string once a year.
const COPYRIGHT_YEAR = SITE_CONFIG.legal.year;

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
    <footer
      className="border-t border-(--border-default) bg-(--bg-elevated)"
      aria-label="Site footer"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div className="lg:col-span-2">
            <Link
              href="/"
              className="flex items-center gap-2 font-bold text-lg text-(--text-primary) w-fit"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-(--brand-indigo) text-white">
                <GraduationCap className="h-3.5 w-3.5" aria-hidden />
              </span>
              {SITE_CONFIG.name}
            </Link>
            <p className="mt-3 max-w-sm text-sm text-(--text-secondary)">
              Close the skills gap and accelerate your team&apos;s growth with
              AI-powered learning paths, skill tracking, and verified
              credentials.
            </p>
            <p className="mt-4 text-xs text-(--text-tertiary)">
              © {COPYRIGHT_YEAR} {copyrightName.replace(/\.$/, "")}. All rights reserved.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-sm font-semibold text-(--text-primary) mb-3">
              Navigation
            </h3>
            <ul className="space-y-2">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-(--text-secondary) hover:text-(--brand-accent-text) transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Product */}
          <div>
            <h3 className="text-sm font-semibold text-(--text-primary) mb-3">
              Product
            </h3>
            <ul className="space-y-2">
              {productLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-(--text-secondary) hover:text-(--brand-accent-text) transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Registered-entity disclosure block.
            UK Companies Act §82 + UK GDPR + most US state-privacy laws all
            require a clearly-rendered registered-entity block. */}
        <div className="mt-10 border-t border-(--border-default) pt-6 text-xs leading-relaxed text-(--text-tertiary)">
          <address className="not-italic">
            <span className="font-medium text-(--text-secondary)">{companyName}</span>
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
              className="hover:text-(--text-primary) transition-colors"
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

        {/* Bottom row */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-(--border-default) pt-6">
          <div className="flex flex-wrap gap-4">
            {legalLinks.map((link) => (
              link.href.startsWith("/") ? (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-xs text-(--text-tertiary) hover:text-(--text-secondary) transition-colors"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-xs text-(--text-tertiary) hover:text-(--text-secondary) transition-colors"
                >
                  {link.label}
                </a>
              )
            ))}
          </div>
          <div className="flex gap-3 items-center">
            <ManageCookiesButton />
          </div>
        </div>
      </div>
    </footer>
  );
}
