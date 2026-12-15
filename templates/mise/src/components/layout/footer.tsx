import Link from "next/link";
import { Zap } from "lucide-react";
import { getRenderableUrl, SITE_CONFIG } from "@/lib/site-config";
import { ManageCookiesButton } from "@/components/ui/manage-cookies-button";

// Pinned via SITE_CONFIG.legal.year so SSR + client renders match across the
// New Year boundary. `new Date().getFullYear()` in a client component would
// compute at hydration time but the SSR HTML carries the build-time year,
// producing a mismatch. Developer updates the string yearly.
const COPYRIGHT_YEAR = SITE_CONFIG.legal.year;

// Build the Legal column dynamically so region-specific links only appear
// for jurisdictions the developer actually serves. Keeps the footer free of
// disclosures that don't apply to the audience.
function buildLegalLinks() {
  const links: Array<{ label: string; href: string }> = [
    { label: "Privacy Policy", href: "/privacy/" },
    { label: "Terms of Service", href: "/terms/" },
    { label: "Cookie Policy", href: "/cookie-policy/" },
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
  if (SITE_CONFIG.regions.us && SITE_CONFIG.compliance.dmca.agentName && !SITE_CONFIG.compliance.dmca.agentName.startsWith("REPLACE")) {
    links.push({ label: "DMCA / Copyright", href: "/dmca/" });
  }
  // UK Modern Slavery Act 2015 §54 — turnover >£36M.
  if (SITE_CONFIG.regions.uk && SITE_CONFIG.compliance.modernSlaveryStatementUrl) {
    links.push({ label: "Modern Slavery Statement", href: SITE_CONFIG.compliance.modernSlaveryStatementUrl });
  }
  return links;
}

const FOOTER_LINKS = {
  Product: [
    { label: "Features", href: "/#features" },
    { label: "How it works", href: "/#how-it-works" },
    { label: "Pricing", href: "/pricing/" },
    { label: "Changelog", href: "/changelog/" },
    { label: "Integrations", href: "/integrations/" },
  ],
  Company: [
    { label: "About", href: "/about/" },
    { label: "Blog", href: "/blog/" },
    { label: "Contact", href: "/contact/" },
    { label: "Careers", href: "/careers/" },
  ],
  Resources: [
    { label: "Documentation", href: "/docs/" },
    { label: "API Reference", href: "/api-reference/" },
    { label: "Status", href: "/status/" },
    { label: "Community", href: "/community/" },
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
  const phone = SITE_CONFIG.contact.phone;

  // The registered-entity disclosure block below shows the legalEntity
  // placeholder verbatim (so an unedited kit is visibly broken in audit).
  // The bottom-row copyright is more visible — fall back to the marketing
  // brand name (SITE_CONFIG.legal.company) until the developer fills in
  // legalEntity. Same pattern shipped on every kit.
  const copyrightName = companyName.startsWith("REPLACE")
    ? SITE_CONFIG.legal.company
    : companyName;
  const socialLinks = [
    { label: "Twitter", href: getRenderableUrl(SITE_CONFIG.social.twitter) },
    { label: "GitHub", href: getRenderableUrl(SITE_CONFIG.social.github) },
    { label: "LinkedIn", href: getRenderableUrl(SITE_CONFIG.social.linkedin) },
    { label: "Discord", href: getRenderableUrl(SITE_CONFIG.social.discord) },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href));

  return (
    <footer className="border-t border-white/8 bg-(--bg-deep) relative">
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-px w-3/4 bg-gradient-to-r from-transparent via-(--brand-accent)/20 to-transparent" aria-hidden="true" />
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        {/* Top row */}
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-(--brand-accent) shadow-[0_0_12px_var(--brand-glow)]">
                <Zap className="h-4 w-4 text-white" strokeWidth={2.5} />
              </div>
              <span className="text-base font-bold">
                {SITE_CONFIG.name}<span className="text-(--brand-accent)">.</span>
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
                      // Internal app routes use next/link. Cross-page hash
                      // links (/#features) and external URLs fall through to
                      // plain <a> — Next.js Link with output:"export" doesn't
                      // reliably scroll to a fragment from a non-home page.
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
              </ul>
            </div>
          ))}
        </div>

        {/* Registered-entity disclosure block.
            UK Companies Act §82 + UK GDPR + most US state-privacy laws all
            require a clearly-rendered registered-entity block. Every field
            flows through SITE_CONFIG.legalEntity / contact.email. */}
        <div className="mt-12 border-t border-white/8 pt-8 text-xs text-muted-foreground">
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
            {phone && (
              <>
                {" · "}
                <a
                  href={`tel:${phone.replace(/\s/g, "")}`}
                  className="hover:text-foreground transition-colors"
                >
                  {phone}
                </a>
              </>
            )}
            {vatNumber && <> · VAT {vatNumber}</>}
            {regulator && (
              <>
                <br />
                <span>Regulated by {regulator}{regulatorNumber && ` (No. ${regulatorNumber})`}</span>
              </>
            )}
          </address>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4 border-t border-white/8 pt-8">
          <p className="text-xs text-muted-foreground">
            &copy; {COPYRIGHT_YEAR} {copyrightName}. All rights reserved.
          </p>
          {/* WCAG 2.2 SC 2.5.8 Target Size — discrete social links must be ≥24×24 px;
              text-xs alone (~16 px) is below the floor. Add inline-flex sizing. */}
          <div className="flex items-center gap-3">
            <ManageCookiesButton />
            {socialLinks.map((link) => (
              <a key={link.label} href={link.href} className="inline-flex min-h-6 items-center px-1 text-xs text-muted-foreground hover:text-foreground transition-colors" aria-label={link.label}>{link.label}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
