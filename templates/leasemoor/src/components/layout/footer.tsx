import Link from "next/link";
import { Building2 } from "lucide-react";
import { SITE_CONFIG, FOOTER_LINKS, buildLegalLinks } from "@/lib/site";
import { ManageCookiesButton } from "@/components/ui/manage-cookies-button";

// Pinned via SITE_CONFIG.legal.year so SSR + client renders match across
// the New Year boundary. `new Date().getFullYear()` in a client component
// would compute at hydration time but the SSR HTML carries the build-time
// year, producing a mismatch. Developer updates this string once a year.
const COPYRIGHT_YEAR = SITE_CONFIG.legal.year;

export default function Footer() {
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
    <footer
      className="border-t"
      style={{
        background: "var(--bg-surface)",
        borderColor: "var(--scrim-white-08)",
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-12">
          {/* Brand column */}
          <div className="col-span-2">
            <Link
              href="/"
              className="flex items-center gap-2.5 mb-4 w-fit"
              style={{ color: "var(--text-primary)" }}
            >
              <div
                className="flex h-8 w-8 items-center justify-center rounded-lg"
                style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}
              >
                <Building2 size={16} strokeWidth={2.5} />
              </div>
              <span className="font-display font-semibold text-base">
                {SITE_CONFIG.name}
              </span>
            </Link>
            <p
              className="text-sm leading-relaxed max-w-xs"
              style={{ color: "var(--text-secondary)" }}
            >
              {SITE_CONFIG.description}
            </p>
            <p
              className="mt-6 text-xs"
              style={{ color: "var(--text-tertiary)" }}
            >
              &copy; {COPYRIGHT_YEAR} {copyrightName.replace(/\.$/, "")}. All rights reserved.
            </p>
          <ManageCookiesButton />
          </div>

          {/* Link groups */}
          {(Object.entries(FOOTER_GROUPS) as [string, readonly { label: string; href: string }[]][]).map(([group, links]) => (
            <div key={group}>
              <p
                className="mb-4 text-xs font-semibold uppercase tracking-widest"
                style={{ color: "var(--text-tertiary)" }}
              >
                {group}
              </p>
              <ul className="flex flex-col gap-3">
                {links.map((link) => (
                  <li key={link.label}>
                    {link.href.startsWith("/") ? (
                      <Link
                        href={link.href}
                        className="text-sm transition-colors duration-150 hover:text-[var(--brand-accent-text)]"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="text-sm transition-colors duration-150 hover:text-[var(--brand-accent-text)]"
                        style={{ color: "var(--text-secondary)" }}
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
        <div
          className="mt-12 pt-8 border-t text-xs leading-relaxed"
          style={{ borderColor: "var(--scrim-white-08)", color: "var(--text-tertiary)" }}
        >
          <address className="not-italic">
            <span className="font-medium" style={{ color: "var(--text-secondary)" }}>{companyName}</span>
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
              className="hover:text-[var(--text-primary)] transition-colors"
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
      </div>
    </footer>
  );
}
