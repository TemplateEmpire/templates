import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SITE, SERVICES, SOCIAL_LINKS, OFFICES, CONTACT } from "@/lib/site";
import { ManageCookiesButton } from "@/components/ui/manage-cookies-button";

const footerLinks = {
  Services: SERVICES.map((s) => ({
    label: s.title,
    href: `/services/${s.id}/`,
  })),
  Studio: [
    { label: "Work", href: "/work/" },
    { label: "About", href: "/about/" },
    { label: "Process", href: "/process/" },
    { label: "Journal", href: "/blog/" },
    { label: "Contact", href: "/contact/" },
  ],
};

// Build the Legal column dynamically so region-specific links only
// appear for jurisdictions the developer actually serves. next.config.ts
// has trailingSlash: true — every internal href uses the /path/ form.
function buildLegalLinks() {
  const links: Array<{ label: string; href: string }> = [
    { label: "Privacy Policy", href: "/privacy/" },
    { label: "Terms of Service", href: "/terms/" },
    { label: "Cookie Policy", href: "/cookie-policy/" },
    { label: "Accessibility", href: "/accessibility/" },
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
// New Year boundary. `new Date().getFullYear()` would compute at hydration
// time but the SSR HTML carries the build-time year, producing a mismatch.
// Developer updates this string yearly.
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
  const FOOTER_GROUPS = {
    ...footerLinks,
    Legal: legalLinks,
  };
  // The registered-entity block above shows the legalEntity placeholder
  // verbatim (so an unedited kit is visibly broken in audit). The
  // bottom-row copyright is more visible — fall back to SITE.legal.company
  // there until the developer fills in legalEntity.
  const copyrightName = companyName.startsWith("REPLACE") ? SITE.legal.company : companyName;

  return (
    <footer
      className="border-t border-[var(--border-subtle)] bg-[var(--bg-deep)]"
      aria-label="Site footer"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        {/*
         * Grid strategy:
         *   mobile (2 cols)  → brand row 1 full-width, three link columns row 2
         *   md (5 cols)      → brand col-span-2, three link columns col-span-1 each
         */}
        <div className="py-12 md:py-16 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-5 md:gap-x-8">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-2 flex flex-col gap-5">
            <Link
              href="/"
              className="flex items-center gap-2 group w-fit"
              aria-label={`${SITE.name}: Home`}
            >
              <span
                className="h-8 w-8 rounded-lg flex items-center justify-center text-[var(--accent-foreground)] font-bold"
                style={{ backgroundColor: "var(--accent)" }}
              >
                M
              </span>
              <span
                className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] text-xl"
                style={{ letterSpacing: "var(--tracking-heading)" }}
              >
                {SITE.name}
              </span>
            </Link>
            <p className="text-[var(--text-secondary)] text-[length:var(--fs-sm)] leading-relaxed max-w-xs">
              {SITE.description}
            </p>

            {/* Contact + offices density */}
            <div className="flex flex-col gap-4 mt-2">
              <a
                href={`mailto:${CONTACT.new}`}
                className="text-[var(--accent-text)] text-[length:var(--fs-sm)] hover:text-[var(--accent)] transition-colors inline-flex items-center gap-1 w-fit py-1.5 min-h-[28px]"
              >
                {CONTACT.new}
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>

              <ul
                className="flex flex-col gap-2"
                aria-label="Offices"
              >
                {OFFICES.map((office) => (
                  <li
                    key={office.name}
                    className="text-[var(--text-tertiary)] text-[length:var(--fs-xs)] flex items-baseline gap-2"
                  >
                    <span
                      className="text-[var(--text-secondary)] uppercase"
                      style={{ letterSpacing: "var(--tracking-label)" }}
                    >
                      {office.name}
                    </span>
                    <span className="text-[var(--text-tertiary)]">
                      {office.timezone}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Link columns — Services, Studio, Legal (Legal built dynamically) */}
          {Object.entries(FOOTER_GROUPS).map(([label, links]) => (
            <div key={label} className="flex flex-col gap-3 md:gap-4">
              <h3
                className="text-[var(--text-tertiary)] text-[length:var(--fs-xs)] font-semibold uppercase"
                style={{ letterSpacing: "var(--tracking-label)" }}
              >
                {label}
              </h3>
              <ul className="flex flex-col gap-2 md:gap-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    {link.href.startsWith("/") ? (
                      <Link
                        href={link.href}
                        className="text-[var(--text-secondary)] text-[length:var(--fs-sm)] hover:text-[var(--text-primary)] transition-colors block leading-tight py-1.5 min-h-[28px] flex items-center"
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="text-[var(--text-secondary)] text-[length:var(--fs-sm)] hover:text-[var(--text-primary)] transition-colors block leading-tight py-1.5 min-h-[28px] flex items-center"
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

        {/* Social links — rendered as visual-only placeholders. Developers must
            replace `href` in SOCIAL_LINKS and swap this <span> for an <a>
            before publishing. See DEMO_CONTENT.md. */}
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-5 gap-y-2 py-6 border-t border-[var(--border-subtle)]">
          {SOCIAL_LINKS.map((social) => (
            <span
              key={social.label}
              className="text-[var(--text-tertiary)] text-[length:var(--fs-sm)] cursor-default select-none"
              aria-label={`${social.label} (placeholder)`}
            >
              {social.label}
            </span>
          ))}
        </div>

        {/* Registered-entity disclosure block.
            UK Companies Act §82 + UK GDPR + most US state-privacy laws all
            require a clearly-rendered registered-entity block. */}
        <div className="pt-6 border-t border-[var(--border-subtle)] text-[length:var(--fs-xs)] leading-relaxed text-[var(--text-tertiary)]">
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
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between py-6 border-t border-[var(--border-subtle)] text-[var(--text-tertiary)] text-[length:var(--fs-xs)] text-center md:text-left">
          <p>
            &copy; {COPYRIGHT_YEAR} {copyrightName}. All rights reserved.
          </p>
          <ManageCookiesButton />
          <p>{SITE.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
