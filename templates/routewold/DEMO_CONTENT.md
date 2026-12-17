# Sample content: Routewold

> **Everything below is sample content. Replace it with your own before publishing.**

Files with sample content start with a `/* DEMO_CONTENT` comment. To list them:

```bash
grep -rln "/\* DEMO_CONTENT" src/
```

## Files to review

### Site details and marketing: `src/lib/site-config.ts` and `src/lib/site.ts`

| Export | Purpose | Action |
|---|---|---|
| `SITE` (in `site-config.ts`) | Brand, legal entity, URL, contact and social fields | Replace every value. Most page text reads from here. |
| `NAV_LINKS`, `APP_NAV_LINKS` | Top + sidebar navigation | Edit labels/routes to match your surfaces. |
| `FEATURES` | Hero + Features section copy | Rewrite for your product's real capabilities. |
| `PRICING_TIERS` | Pricing grid | Replace tier names, prices, feature bullets. |
| `TESTIMONIALS` | Customer quotes | Made up. Replace with real quotes you have permission to use, or remove the section. |
| `INTEGRATIONS` | Integrations section | Currently generic category labels. Swap for real commercial partners you have permission to list. |
| `BLOG_POSTS` | Blog index | Replace with real articles; delete placeholder posts before enabling the blog. |
| `COMPANY_STATS` | Stats grid (stops per route, trial length, tracking, platforms) | Replace with facts about your own product. |
| `COMPANY_VALUES` | About page values | Rewrite in your own voice. |

### Operational mock data: `src/lib/mock-data.ts`

Deterministic fixtures that drive the dashboard, driver portal, and public
tracking page. Swap these for API calls once you wire the kit to your
backend.

- `VEHICLES`: fleet inventory
- `DRIVERS`: driver roster
- `ROUTES`: route plans and swimlane data
- `SHIPMENTS`: tracking IDs (DSP-YYYY-NNNN format) and events
- `HOURS_OF_SERVICE`: HOS / tachograph records
- `INSPECTION_REPORTS`: pre-/post-trip DVIRs
- `FUEL_LOGS`: fuel-fill records
- `WAREHOUSE_ITEMS`, `ALERTS`, `MAINTENANCE_RECORDS`, `COMPLIANCE_RECORDS`, `DELIVERIES`, `DISPATCH_TASKS`, `FLEET_SUMMARY`, `WEEKLY_METRICS`: the remaining console pages

### Pages with placeholder content

| File | What's demo |
|---|---|
| `src/app/about/page.tsx` | Leadership array (Lena Koch, Ravi Subramaniam, Anya Petrov, David Osei). Replace with your real team. |
| `src/app/enterprise/page.tsx` | `ENTERPRISE_STATS`: depots, support hours, response target, single sign-on. Keep only what you offer. |
| `src/app/security/page.tsx` | `SECURITY_FEATURES`: encryption, backups, access, audit logs. Describe only what you really do. |
| `src/app/privacy/page.tsx` | Full privacy-policy body. Brand fields come from `SITE`; legal content is placeholder. Have your own counsel review. |
| `src/app/terms/page.tsx` | Full ToS body. Same caveat. |
| `src/app/contact/page.tsx` | Phone / email / address come from `SITE.contact.*`. Edit SITE to update. |
| `src/app/blog/page.tsx` | Reads `BLOG_POSTS` from `src/lib/site.ts`. |
| `src/app/docs/page.tsx` | Placeholder doc cards. |
| `src/app/features/page.tsx` | Feature grid body copy. |
| `src/app/solutions/{delivery,field-service,trucking}/page.tsx` | Body copy; metadata reads from SITE. |
| `src/app/track/[trackingId]/tracking-view.tsx` | Public tracking UX uses drivers + routes from `mock-data.ts`. |
| `src/components/auth/{login,register,forgot-password}-form.tsx` | Placeholder form copy. |

### Before you publish

- Have your own lawyer review the privacy, terms and security pages.
- Check every promise in the pricing plans and service terms, including the uptime
  targets in `src/app/terms/page.tsx` and `src/components/sections/pricing-preview.tsx`.
