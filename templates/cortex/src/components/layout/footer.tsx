import Link from "next/link";
import { Github, Twitter, MessageSquare, Zap } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site";
import { ManageCookiesButton } from "@/components/ui/manage-cookies-button";

// Build the Legal column dynamically so region-specific links only appear
// for jurisdictions the developer actually serves. Keeps the footer free of
// disclosures that don't apply to the audience.
function buildLegalLinks() {
  const links: Array<{ label: string; href: string }> = [
    { label: "Terms", href: "/terms/" },
    { label: "Privacy", href: "/privacy/" },
    { label: "Cookie Policy", href: "/cookie-policy/" },
    { label: "Accessibility", href: "/accessibility/" },
    { label: "Acceptable Use", href: "/acceptable-use/" },
    { label: "SLA", href: "/sla/" },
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
    { href: "/features/", label: "Features" },
    { href: "/integrations/", label: "Integrations" },
    { href: "/pricing/", label: "Pricing" },
    { href: "/enterprise/", label: "Enterprise" },
    { href: "/security/", label: "Security" },
    { href: "/use-cases/", label: "Use Cases" },
  ],
  Resources: [
    { href: "/blog/", label: "Blog" },
    { href: "/docs/", label: "Docs" },
    { href: "/changelog/", label: "Changelog" },
    { href: "/status/", label: "Status" },
    { href: "/about/", label: "About" },
    { href: "/contact/", label: "Contact" },
  ],
};

// Pinned via SITE_CONFIG.legal.year so SSR + client renders match across
// the New Year boundary. `new Date().getFullYear()` in a client component
// would compute at hydration time (current year) but SSR HTML carries
// the build-time year, producing a mismatch. Developer updates this string
// once a year — same maintenance cost, no hydration risk.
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
  const FOOTER_GROUPS = { ...FOOTER_LINKS, Legal: legalLinks };

  // The registered-entity disclosure block below shows the legalEntity
  // placeholder verbatim (so an unedited kit is visibly broken in audit).
  // The bottom-row copyright is more visible — fall back to the marketing
  // brand name (SITE_CONFIG.legal.company) until the developer fills in
  // legalEntity.
  const copyrightName = companyName.startsWith("REPLACE")
    ? SITE_CONFIG.legal.company
    : companyName;

  return (
    <footer className="border-t border-(--border-default) bg-(--bg-panel) mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Brand col */}
          <div className="col-span-2 animate-fade-up">
            <Link href="/" className="flex items-center gap-2 text-(--text-primary) font-semibold">
              <span className="flex items-center justify-center w-7 h-7 rounded-md bg-(--brand-violet-muted) border border-(--border-accent)">
                <Zap className="w-3.5 h-3.5 text-(--brand-violet)" aria-hidden="true" />
              </span>
              <span className="text-sm">{SITE_CONFIG.name}</span>
            </Link>
            <p className="mt-3 text-sm text-(--text-secondary) max-w-xs">
              {SITE_CONFIG.description}
            </p>
            <div className="mt-4 flex gap-3">
              {[
                { href: SITE_CONFIG.social.github, label: "GitHub", Icon: Github },
                { href: SITE_CONFIG.social.x, label: "X (Twitter)", Icon: Twitter },
                { href: SITE_CONFIG.social.discord, label: "Discord", Icon: MessageSquare },
              ].filter(({ href }) => !!href).map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="text-(--text-tertiary) hover:text-(--text-primary) hover:scale-110 hover:-translate-y-0.5 transition-all duration-200"
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Link cols */}
          {Object.entries(FOOTER_GROUPS).map(([group, links], gi) => (
            <div
              key={group}
              className="animate-fade-up"
              style={{ animationDelay: `${(gi + 1) * 100}ms` }}
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-(--text-tertiary) mb-3">
                {group}
              </p>
              <ul className="flex flex-col gap-2">
                {links.map(({ href, label }) => (
                  <li key={href}>
                    {href.startsWith("/") ? (
                      <Link
                        href={href}
                        className="text-sm text-(--text-secondary) hover:text-(--text-primary) transition-colors"
                      >
                        {label}
                      </Link>
                    ) : (
                      <a
                        href={href}
                        className="text-sm text-(--text-secondary) hover:text-(--text-primary) transition-colors"
                      >
                        {label}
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
        <div className="mt-10 pt-6 border-t border-(--border-default) text-xs leading-relaxed text-(--text-tertiary)">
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

        <div
          className="mt-6 pt-6 border-t border-(--border-default) flex flex-col sm:flex-row items-center justify-between gap-3 animate-fade-in"
          style={{ animationDelay: "300ms" }}
        >
          <p className="text-xs text-(--text-tertiary)">
            © {COPYRIGHT_YEAR} {copyrightName.replace(/\.$/, "")}. All rights reserved.
          </p>
          <ManageCookiesButton />
        </div>
      </div>
    </footer>
  );
}
