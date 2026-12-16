import { SITE_CONFIG } from "@/config/site";

/**
 * Site-wide JSON-LD structured data. Mounted in the root layout so it
 * appears on every page. Adds two Schema.org graphs:
 *
 *   - Organization — registered-entity identity for the company. Pulls
 *     legal name, registered address, email (support), and `sameAs` (any
 *     non-empty social URLs) from SITE_CONFIG. Placeholder values
 *     (`REPLACE WITH…`) are stripped before emit so crawlers don't index
 *     them. Search engines use this for knowledge-panel surfacing.
 *
 *   - SoftwareApplication — what this product *is*. Helps Google surface
 *     the kit as a SaaS in vertical-search results.
 *
 * For per-page schemas (Article on blog posts), use ArticleStructuredData
 * below. The base component intentionally does only the always-on graphs.
 */

// Escapes any `<` character in the JSON to its `<` unicode escape so
// the payload cannot terminate the enclosing `<script>` tag (for example a
// `</script>` substring in a Schema.org description string would otherwise
// close the surrounding tag). Next.js / React's standard JSON-LD pattern.
// Inputs to these components are static SITE_CONFIG + build-time BLOG_POSTS
// content (never user input), but the escape is cheap and defends against
// future content sources that might be less trustworthy.
function safeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function StructuredData() {
  const base = SITE_CONFIG.url.replace(/\/$/, "");

  // SITE_CONFIG.legalEntity ships with `REPLACE WITH...` placeholder strings
  // by design (legal-CYA). Only emit Organization fields when they look like
  // real values — emit nothing rather than feed a placeholder to crawlers.
  const looksReal = (value: string | undefined): value is string =>
    typeof value === "string" && value.length > 0 && !value.startsWith("REPLACE WITH");

  const legalName = looksReal(SITE_CONFIG.legalEntity.companyName)
    ? SITE_CONFIG.legalEntity.companyName
    : undefined;
  const address = looksReal(SITE_CONFIG.legalEntity.registeredAddress)
    ? SITE_CONFIG.legalEntity.registeredAddress
    : undefined;
  const vatNumber = SITE_CONFIG.legalEntity.vatNumber || undefined;

  const organization: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: legalName || SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    logo: `${base}/og-image.svg`,
    description: SITE_CONFIG.description,
    email: SITE_CONFIG.email.support,
  };
  if (legalName) organization.legalName = legalName;
  if (address) {
    organization.address = {
      "@type": "PostalAddress",
      streetAddress: address,
    };
  }
  if (vatNumber) organization.vatID = vatNumber;
  // sameAs accepts the full list of public profile URLs for the organisation.
  // SITE_CONFIG.social ships with empty-string placeholders by default; only
  // emit values the developer has actually filled in. The cast to `string[]` is
  // because SITE_CONFIG is `as const` so each value is typed as `""`; an
  // edited config will hold real URL strings at runtime.
  const sameAs = (Object.values(SITE_CONFIG.social) as string[]).filter(
    (v) => v.length > 0,
  );
  if (sameAs.length > 0) organization.sameAs = sameAs;

  // No `offers` block — schema.org docs say omitting `offers` is preferable
  // to emitting misleading pricing. The kit's pricing page advertises paid
  // plans; embedding `price: "0"` here would put contradictory data in front
  // of crawlers. When wiring up real billing, add an `offers` block whose
  // values track the live pricing source.
  const softwareApplication = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_CONFIG.name,
    description: SITE_CONFIG.description,
    url: SITE_CONFIG.url,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(organization) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(softwareApplication) }}
      />
    </>
  );
}

export function ArticleStructuredData({
  title,
  description,
  slug,
  publishedAt,
  author,
}: {
  title: string;
  description: string;
  slug: string;
  publishedAt: string;
  author?: string;
}) {
  const base = SITE_CONFIG.url.replace(/\/$/, "");
  const publisherName =
    SITE_CONFIG.legalEntity.companyName &&
    !SITE_CONFIG.legalEntity.companyName.startsWith("REPLACE WITH")
      ? SITE_CONFIG.legalEntity.companyName
      : SITE_CONFIG.name;
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    url: `${base}/blog/${slug}/`,
    datePublished: publishedAt,
    dateModified: publishedAt,
    // When `author` is omitted, fall back to the same organisation identity
    // used for `publisher` so the schema doesn't drift between the legal
    // entity (publisher) and the display brand (author).
    author: author
      ? { "@type": "Person", name: author }
      : { "@type": "Organization", name: publisherName },
    publisher: {
      "@type": "Organization",
      name: publisherName,
      logo: { "@type": "ImageObject", url: `${base}/og-image.svg` },
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJsonLd(article) }}
    />
  );
}
