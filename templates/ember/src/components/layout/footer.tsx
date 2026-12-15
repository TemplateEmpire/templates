import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";
import { Logo } from "@/components/ui/logo";
import { ManageCookiesButton } from "@/components/ui/manage-cookies-button";

// Demo flag (see layout.tsx). On the demo we substitute fictional
// canonical values for the still-placeholder legalEntity + social config so
// the footer reads coherently; production builds keep the obvious-fake sentinels.
const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

// Resolve a social URL: hide on the "/#" / "#" sentinel for developers; on the
// live demo, fall back to an unowned placeholder handle so the icon renders.
function resolveSocial(href: string, demoUrl: string): string | null {
  if (href && href !== "/#" && href !== "#") return href;
  return IS_DEMO ? demoUrl : null;
}

// Build the Legal column dynamically so region-specific links only appear
// for jurisdictions the developer actually serves. Keeps the footer free of
// disclosures that don't apply to the audience.
function buildLegalLinks() {
  const links: Array<{ label: string; href: string }> = [
    { label: "Privacy", href: "/privacy/" },
    { label: "Terms", href: "/terms/" },
    { label: "Cookies", href: "/cookie-policy/" },
    { label: "Accessibility", href: "/accessibility/" },
    { label: "Security", href: "/security/" },
  ];
  // California / Connecticut / Colorado / Texas / others require a "Do
  // Not Sell or Share My Personal Information" link in the footer when
  // the business sells or shares PII for cross-context behavioural ads.
  if (SITE_CONFIG.regions.us && SITE_CONFIG.compliance.ccpa.doNotSell) {
    links.push({ label: "Do Not Sell or Share My Info", href: "/do-not-sell/" });
  }
  // CPRA: separate link required when collecting sensitive PII.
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

const FOOTER_LINKS = {
  product: [
    { label: "Features", href: "/features/" },
    { label: "Solutions", href: "/solutions/" },
    { label: "Enterprise", href: "/enterprise/" },
    { label: "Case Studies", href: "/case-studies/" },
    { label: "Changelog", href: "/changelog/" },
    { label: "Docs", href: "/docs/" },
  ],
  company: [
    { label: "About", href: "/about/" },
    { label: "Blog", href: "/blog/" },
    { label: "Careers", href: "/careers/" },
    { label: "Contact", href: "/contact/" },
    { label: "Status", href: "/status/" },
  ],
};

// Pinned via SITE_CONFIG.legal.year so SSR + client renders match across the
// New Year boundary. `new Date().getFullYear()` in a client component would
// compute at hydration time but the SSR HTML carries the build-time year,
// producing a mismatch. Developer updates the string yearly.
const COPYRIGHT_YEAR = SITE_CONFIG.legal.year;


function TwitterIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
    </svg>
  );
}

export function Footer() {
  const {
    companyName: rawCompanyName,
    companyNumber: rawCompanyNumber,
    placeOfRegistration: rawPlaceOfRegistration,
    registeredAddress: rawRegisteredAddress,
    vatNumber,
    regulator,
    regulatorNumber,
  } = SITE_CONFIG.legalEntity;

  // Production builds show the legalEntity placeholders verbatim (so an unedited
  // kit is visibly broken in audit). On the live demo only, substitute
  // fictional canonical entity details so the disclosure block reads as a
  // real company. The site-config defaults stay untouched.
  const showDemoEntity = rawCompanyName.startsWith("REPLACE") && IS_DEMO;
  const companyName = showDemoEntity ? SITE_CONFIG.legal.companyFull : rawCompanyName;
  const companyNumber = showDemoEntity ? "14782041" : rawCompanyNumber;
  const placeOfRegistration = showDemoEntity ? "Registered in England and Wales" : rawPlaceOfRegistration;
  const registeredAddress = showDemoEntity
    ? "20 Greek Street, Soho, London W1D 4DU, United Kingdom"
    : rawRegisteredAddress;

  // The bottom-row copyright is more visible — fall back to the marketing
  // brand name (SITE_CONFIG.legal.company) while the placeholder stands.
  const copyrightName = companyName.startsWith("REPLACE")
    ? SITE_CONFIG.legal.company
    : companyName;

  const socials = [
    { Icon: TwitterIcon, label: "Twitter", href: resolveSocial(SITE_CONFIG.social.twitter, "https://twitter.com/ember") },
    { Icon: GitHubIcon, label: "GitHub", href: resolveSocial(SITE_CONFIG.social.github, "https://github.com/ember") },
    { Icon: LinkedInIcon, label: "LinkedIn", href: resolveSocial(SITE_CONFIG.social.linkedin, "https://linkedin.com/company/ember") },
  ].flatMap((s) => (s.href ? [{ Icon: s.Icon, label: s.label, href: s.href }] : []));
  const legalLinks = buildLegalLinks();

  return (
    <footer className="bg-(--muted) border-t border-(--border)">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand column */}
          <div className="lg:col-span-1">
            <Logo />
            <p className="mt-3 text-sm text-(--muted-fg) leading-relaxed max-w-xs">
              {SITE_CONFIG.description}
            </p>
            {socials.length > 0 && (
              <div className="flex items-center gap-3 mt-5">
                {socials.map(({ Icon, label, href }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${SITE_CONFIG.name} on ${label}`}
                    className="w-9 h-9 rounded-lg border border-(--border) flex items-center justify-center text-(--muted-fg) hover:text-(--primary) hover:border-(--primary) transition-colors"
                  >
                    <Icon />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Product column */}
          <div>
            <h3 className="text-sm font-semibold text-(--fg) mb-4">Product</h3>
            <ul className="space-y-2.5">
              {FOOTER_LINKS.product.map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-6 items-center text-sm text-(--muted-fg) hover:text-(--fg) transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company column */}
          <div>
            <h3 className="text-sm font-semibold text-(--fg) mb-4">Company</h3>
            <ul className="space-y-2.5">
              {FOOTER_LINKS.company.map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-6 items-center text-sm text-(--muted-fg) hover:text-(--fg) transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal column — built dynamically from SITE_CONFIG.regions/compliance */}
          <div>
            <h3 className="text-sm font-semibold text-(--fg) mb-4">Legal</h3>
            <ul className="space-y-2.5">
              {legalLinks.map(({ label, href }) => (
                <li key={label}>
                  {href.startsWith("/") ? (
                    <Link
                      href={href}
                      className="inline-flex min-h-6 items-center text-sm text-(--muted-fg) hover:text-(--fg) transition-colors"
                    >
                      {label}
                    </Link>
                  ) : (
                    <a
                      href={href}
                      className="inline-flex min-h-6 items-center text-sm text-(--muted-fg) hover:text-(--fg) transition-colors"
                    >
                      {label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Registered-entity disclosure block.
            UK Companies Act §82 + UK GDPR + most US state-privacy laws all
            require a clearly-rendered registered-entity block. Every field
            flows through SITE_CONFIG.legalEntity / contact.email. */}
        <div className="mt-12 border-t border-(--border) pt-8 text-xs text-(--muted-fg)">
          <address className="not-italic leading-relaxed">
            <span className="font-medium text-(--fg)">{companyName}</span>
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
              className="hover:text-(--fg) transition-colors"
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

        {/* Bottom bar */}
        <div className="mt-8 pt-6 border-t border-(--border) flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-(--muted-fg)">
            © {COPYRIGHT_YEAR} {copyrightName}. All rights reserved.
          </p>
          <ManageCookiesButton />
          <p className="text-sm text-(--muted-fg)">Built in London</p>
        </div>
      </div>
    </footer>
  );
}
