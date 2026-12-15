/* DEMO_CONTENT - footer brand blurb. Replace before publishing. */
import type { ComponentType, SVGProps } from "react";
import Link from "next/link";
import { Terminal, Twitter, Github, Linkedin } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";
import { ManageCookiesButton } from "@/components/ui/manage-cookies-button";

// Build the Legal column dynamically so region-specific links only appear
// for jurisdictions the developer actually serves. Keeps the footer free of
// disclosures that don't apply to the audience.
function buildLegalLinks(): ReadonlyArray<{ href: string; label: string }> {
  const links: Array<{ href: string; label: string }> = [
    { href: "/privacy/", label: "Privacy" },
    { href: "/terms/", label: "Terms" },
    { href: "/cookie-policy/", label: "Cookies" },
    { href: "/accessibility/", label: "Accessibility" },
  ];
  // California / Connecticut / Colorado / Texas / others require a "Do Not
  // Sell or Share My Personal Information" link in the footer when the
  // business sells or shares PII for cross-context behavioural ads.
  if (SITE_CONFIG.regions.us && SITE_CONFIG.compliance.ccpa.doNotSell) {
    links.push({
      href: "/do-not-sell/",
      label: "Do Not Sell or Share My Personal Information",
    });
  }
  // CPRA: separate link required when collecting sensitive PII.
  if (SITE_CONFIG.regions.us && SITE_CONFIG.compliance.ccpa.sensitivePII) {
    links.push({
      href: "/do-not-sell/#sensitive",
      label: "Limit Use of My Sensitive Personal Information",
    });
  }
  // 17 USC §512(c)(2) — DMCA Designated Agent contact, reachable from the
  // public footer when the site hosts user-uploaded content. Toggle on by
  // filling in compliance.dmca.agentName (any non-REPLACE value).
  if (SITE_CONFIG.regions.us && SITE_CONFIG.compliance.dmca.agentName && !SITE_CONFIG.compliance.dmca.agentName.startsWith("REPLACE")) {
    links.push({ href: "/dmca/", label: "DMCA" });
  }
  // UK Modern Slavery Act 2015 §54 — turnover >£36M.
  if (SITE_CONFIG.regions.uk && SITE_CONFIG.compliance.modernSlaveryStatementUrl) {
    links.push({
      href: SITE_CONFIG.compliance.modernSlaveryStatementUrl,
      label: "Modern Slavery",
    });
  }
  return links;
}

const FOOTER_LINKS = {
  Product: [
    { href: "/pricing/", label: "Pricing" },
    { href: "/blog/", label: "Blog" },
    { href: "/status/", label: "Status" },
  ],
  Developers: [
    { href: "/docs/", label: "Documentation" },
    { href: "/changelog/", label: "Changelog" },
    { href: "/security/", label: "Security" },
  ],
  Company: [
    { href: "/about/", label: "About" },
    { href: "/careers/", label: "Careers" },
    { href: "/contact/", label: "Contact" },
  ],
  Legal: buildLegalLinks(),
} as const;

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

const SOCIAL_LINKS: ReadonlyArray<{
  href: string;
  label: string;
  Icon: IconComponent;
}> = [
  { href: SITE_CONFIG.social.twitter, label: "Twitter / X", Icon: Twitter },
  { href: SITE_CONFIG.social.github, label: "GitHub", Icon: Github },
  { href: SITE_CONFIG.social.linkedin, label: "LinkedIn", Icon: Linkedin },
];

export function SiteFooter() {
  const { companyName, companyNumber, placeOfRegistration, registeredAddress, vatNumber, regulator, regulatorNumber } =
    SITE_CONFIG.legalEntity;

  // The registered-entity disclosure block below shows the legalEntity
  // placeholder verbatim (so an unedited kit is visibly broken in audit).
  // The bottom-row copyright is more visible — fall back to the marketing
  // brand name (SITE_CONFIG.legal.company) until the developer fills in
  // legalEntity.
  const copyrightName = companyName.startsWith("REPLACE") ? SITE_CONFIG.legal.company : companyName;

  return (
    <footer
      className="relative z-[2] border-t border-[var(--border-glow)] bg-[var(--bg-surface)]"
      style={{ boxShadow: "0 -1px 0 var(--brand-glow)" }}
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="mb-8">
          <Link href="/" className="flex items-center gap-2 text-[var(--text-primary)]">
            <Terminal className="h-5 w-5 text-[var(--brand-accent)]" />
            <span className="text-sm font-semibold tracking-tight">{SITE_CONFIG.name}</span>
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-[var(--text-tertiary)]">{SITE_CONFIG.footerBlurb}</p>
        </div>

        {/* Link columns — 2-across on mobile, 4-across from sm. */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-8">
          {Object.entries(FOOTER_LINKS).map(([category, links]) => (
            <div key={category}>
              <h2 className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-tertiary)] sm:text-xs">{category}</h2>
              <ul className="mt-3 space-y-2">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-11 items-center py-2 text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)] sm:text-sm"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Registered-entity disclosure block.
            UK Companies Act §82 + UK GDPR + US state-privacy laws all
            require a clearly-rendered registered-entity block. Every field
            flows through SITE_CONFIG.legalEntity / contact.email. */}
        <div className="mt-12 border-t border-[var(--border-primary)] pt-8 text-xs text-[var(--text-tertiary)]">
          <address className="not-italic leading-relaxed">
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
            <a href={`mailto:${SITE_CONFIG.contact.email}`} className="transition-colors hover:text-[var(--text-primary)]">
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

        {/* Bottom bar */}
        <div className="mt-8 flex flex-col gap-4 border-t border-[var(--border-primary)] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[var(--text-tertiary)]">
            &copy; {SITE_CONFIG.legal.year} {copyrightName}. All rights reserved.
          </p>
          <ul className="flex items-center gap-2">
            <li><ManageCookiesButton /></li>
            {SOCIAL_LINKS.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  aria-label={label}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[var(--text-tertiary)] transition-colors hover:text-[var(--brand-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
                >
                  <Icon aria-hidden="true" className="h-4 w-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
