import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Monogram } from "@/components/brand/monogram";
import { NAV_LINKS, SITE_CONFIG } from "@/lib/site";
import { ManageCookiesButton } from "@/components/ui/manage-cookies-button";

// Build the Legal column dynamically so region-specific links only appear
// for jurisdictions the developer actually serves. Keeps the footer free of
// disclosures that don't apply to the audience.
function buildLegalLinks() {
  const links: Array<{ label: string; href: string }> = [
    { label: "Privacy", href: "/privacy/" },
    { label: "Terms", href: "/terms/" },
    { label: "Cookies", href: "/cookie-policy/" },
    { label: "Accessibility", href: "/accessibility/" },
    { label: "Returns", href: "/returns/" },
    { label: "Shipping", href: "/shipping/" },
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
  // 17 USC §512(c)(2) — DMCA Designated Agent contact reachable from the
  // public footer when the site hosts user-uploaded content.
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

const servicePoints = [
  { title: "Delivery", copy: "UK orders arrive in one to two working days, fully tracked." },
  { title: "Returns", copy: "Return anything unworn within 14 days of delivery." },
  { title: "Appointments", copy: "Book a fitting or a styling appointment at any of our stores." },
  { title: "Repairs", copy: "Coats, zips and linings repaired for as long as you own them." },
];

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
  const legalLinks = buildLegalLinks();

  return (
    <footer className="border-t border-border bg-[color:var(--bg-deep)]/86">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-[clamp(2.5rem,5vh,4rem)] sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8">
        <div className="space-y-6">
          <div className="flex items-center gap-3 text-primary">
            <Monogram animated className="h-10 w-10" />
            <div>
              <p className="font-display text-3xl text-foreground">{SITE_CONFIG.name}</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Spring 26 collection</p>
            </div>
          </div>
          <p className="max-w-md text-sm leading-7 text-muted-foreground">{SITE_CONFIG.description}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {servicePoints.map(({ title, copy }) => (
              <div key={title} className="cut-panel p-4">
                <p className="eyebrow mb-2">{title}</p>
                <p className="text-sm leading-6 text-muted-foreground">{copy}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="grid gap-10 sm:grid-cols-3 lg:pl-12">
          <div>
            <p className="eyebrow mb-4">Explore</p>
            <div className="grid gap-3 text-sm text-muted-foreground">
              {NAV_LINKS.map((link) => (
                <Link key={link.href} href={link.href} className="transition-colors hover:text-foreground">
                  {link.label}
                </Link>
              ))}
              <Link href="/account/" className="transition-colors hover:text-foreground">Account</Link>
              <Link href="/checkout/" className="transition-colors hover:text-foreground">Checkout</Link>
            </div>
          </div>
          <div>
            <p className="eyebrow mb-4">About Noir</p>
            <div className="grid gap-3 text-sm text-muted-foreground">
              <Link href="/stores/" className="transition-colors hover:text-foreground">Store locator</Link>
              <Link href="/editorial/" className="transition-colors hover:text-foreground">The Journal</Link>
              <Link href="/sustainability/" className="transition-colors hover:text-foreground">Sustainability</Link>
              <Link href="/craftsmanship/" className="transition-colors hover:text-foreground">Craftsmanship</Link>
              <Link href="/vip/" className="transition-colors hover:text-foreground">VIP membership</Link>
              <Link href="/docs/" className="transition-colors hover:text-foreground">Documentation</Link>
            </div>
          </div>
          <div>
            <p className="eyebrow mb-4">Connect</p>
            <div className="grid gap-3 text-sm text-muted-foreground">
              {SITE_CONFIG.social.email && (
                <a href={`mailto:${SITE_CONFIG.social.email}`} className="inline-flex items-center gap-2 transition-colors hover:text-foreground">
                  Studio email
                  <ArrowUpRight size={14} />
                </a>
              )}
              {SITE_CONFIG.social.instagram && (
                <a href={SITE_CONFIG.social.instagram} className="transition-colors hover:text-foreground">Instagram</a>
              )}
              {SITE_CONFIG.social.pinterest && (
                <a href={SITE_CONFIG.social.pinterest} className="transition-colors hover:text-foreground">Pinterest</a>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Registered-entity disclosure block.
          UK Companies Act §82 + UK GDPR + most US state-privacy laws all
          require a clearly-rendered registered-entity block. Every field
          flows through SITE_CONFIG.legalEntity / contact.email. */}
      <div className="mx-auto max-w-7xl border-t border-border px-4 py-5 text-xs leading-relaxed text-muted-foreground sm:px-6 lg:px-8">
        <address className="not-italic">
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

      <div className="mx-auto flex max-w-7xl flex-col gap-3 border-t border-border px-4 py-5 text-[11px] uppercase tracking-[0.28em] text-muted-foreground sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <span>{SITE_CONFIG.legal.company} / {SITE_CONFIG.legal.year}</span>
        <div className="flex flex-wrap gap-4">
          <ManageCookiesButton />
          {legalLinks.map(({ label, href }) => (
            href.startsWith("/") ? (
              <Link key={label} href={href} className="transition-colors hover:text-foreground">{label}</Link>
            ) : (
              <a key={label} href={href} className="transition-colors hover:text-foreground">{label}</a>
            )
          ))}
        </div>
      </div>
    </footer>
  );
}
