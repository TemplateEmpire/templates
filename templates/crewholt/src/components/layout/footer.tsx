import Link from "next/link";
import { Activity } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site";
import { ManageCookiesButton } from "@/components/ui/manage-cookies-button";

// Build the Legal column dynamically so region-specific links only appear
// for jurisdictions the developer actually serves.
function buildLegalLinks() {
  // next.config.ts has trailingSlash: true — all internal routes need
  // the trailing-slash form so static export emits the correct .html
  // and avoids host-specific redirect dependencies.
  const links: Array<{ label: string; href: string }> = [
    { label: "Privacy", href: "/privacy/" },
    { label: "Terms", href: "/terms/" },
    { label: "Cookie Policy", href: "/cookie-policy/" },
    { label: "Accessibility", href: "/accessibility/" },
    { label: "Security", href: "/security/" },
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
    { label: "Features", href: "/features/" },
    { label: "Pricing", href: "/pricing/" },
    { label: "Integrations", href: "/integrations/" },
    { label: "Changelog", href: "/changelog/" },
    { label: "Docs", href: "/docs/" },
  ],
  Company: [
    { label: "About", href: "/about/" },
    { label: "Blog", href: "/blog/" },
    { label: "Careers", href: "/careers/" },
    { label: "Contact", href: "/contact/" },
  ],
};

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

  // The registered-entity disclosure block below shows the legalEntity
  // placeholder verbatim (so an unedited kit is visibly broken in audit).
  // The bottom-row copyright is more visible — fall back to the marketing
  // brand name (SITE_CONFIG.legal.company) until the developer fills in
  // legalEntity.
  const copyrightName = companyName.startsWith("REPLACE")
    ? SITE_CONFIG.legal.company
    : companyName;
  const legalLinks = buildLegalLinks();
  const FOOTER_GROUPS = { ...FOOTER_LINKS, Legal: legalLinks };

  return (
    <footer className="border-t border-(--border-default) bg-(--bg-surface)">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {/* Brand */}
          <div className="col-span-2 sm:col-span-1">
            <Link
              href="/"
              className="flex items-center gap-2 font-bold text-base text-(--text-primary)"
            >
              <span
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-(--brand-rose)"
                aria-hidden="true"
              >
                <Activity className="h-3.5 w-3.5 text-(--bg-deep)" strokeWidth={2.5} />
              </span>
              {SITE_CONFIG.name}
            </Link>
            <p className="mt-3 text-sm text-(--text-secondary) leading-relaxed max-w-[200px]">
              The people platform built for modern, growing teams.
            </p>
          </div>

          {/* Links */}
          {Object.entries(FOOTER_GROUPS).map(([group, links]) => (
            <div key={group}>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-(--text-tertiary) mb-3">
                {group}
              </h2>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    {link.href.startsWith("/") ? (
                      <Link
                        href={link.href}
                        className="text-sm text-(--text-secondary) hover:text-(--text-primary) transition-colors"
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="text-sm text-(--text-secondary) hover:text-(--text-primary) transition-colors"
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

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-(--border-default) pt-6">
          <p className="text-xs text-(--text-tertiary)">
            © {COPYRIGHT_YEAR} {copyrightName}. All rights reserved.
          </p>
          <ManageCookiesButton />
          <p className="text-xs text-(--text-tertiary)">
            Built for teams of 10 to 10,000.
          </p>
        </div>
      </div>
    </footer>
  );
}
