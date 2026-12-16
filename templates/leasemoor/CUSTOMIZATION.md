# Customisation guide: Leasemoor

## Rebrand in five steps

### 1. Name, contact details and legal entity

Edit `SITE_CONFIG` in `src/lib/site.ts`. `src/lib/site-config.ts` re-exports it, so edit `site.ts` only.

- Product name, tagline, description and site address
- Contact emails and phone number
- `legalEntity`: fill in every `REPLACE WITH ...` value
- `regions`: switch off any region you don't serve
- `compliance` and `cookieConsent`: see `COMPLIANCE.md`

Navigation links are in `NAV_LINKS`, `DASHBOARD_NAV_LINKS` and `FOOTER_LINKS` in `src/lib/site.ts`.

### 2. Colours

All colours are OKLCH custom properties in `src/app/globals.css`.

Change `--p-accent-hue` at the top of `:root` (ships as `225`, sky blue). The accent ramp and every accent glow follow it in both themes.

`--brand-accent` and `--brand-accent-text` hold the accent. Listing statuses (`--status-*`), the second chart colour (`--chart-2`) and the property artwork (`--art-*`) keep their own hues.

`--on-accent` is the text colour for anything filled with the accent. Check it against
your new accent: it needs a contrast ratio of at least 4.5:1.

Some files can't read CSS custom properties, such as the social sharing image. They use
the hex values in `BRAND` in `src/lib/tokens.ts`, so update those to match.

### 3. Fonts

Fonts load through `next/font/google` in `src/app/layout.tsx`: **Urbanist** for headings (`--font-urbanist`) and **Inter** for everything else (`--font-inter`).
Swap the imports for your own and keep the variable names, or rename them in
`globals.css` as well.

To host the fonts yourself, put the files in `public/fonts/` and use `next/font/local`:

```ts
import localFont from "next/font/local";

const urbanist = localFont({
  src: "../../public/fonts/Urbanist.woff2",
  variable: "--font-urbanist",
});
```

### 4. Icons and sharing image

- `src/app/icon.svg` is the browser icon
- `src/app/opengraph-image.tsx` draws the social sharing image at build time

### 5. Sample content

Every name, price, figure and quote is made up. Work through `DEMO_CONTENT.md` and
replace it before you publish, and have your own lawyer check the legal pages.

## Property artwork

The kit contains no photographs. `src/components/ui/property-art.tsx` draws each
building and room as SVG, coloured by the `--art-*` tokens in `globals.css`. Each
listing in `src/lib/mock-data.ts` picks its drawing with the `art` field.

To use your own photos, replace `<PropertyArt />` with an image in the listing cards,
the property detail page and the hero carousel, and give every image useful alt text.

## Light and dark mode

The kit starts in dark mode, and visitors can switch. The choice is saved in
`localStorage` and applied before the page paints. Both sets of values are in
`globals.css`, with a separate block for each theme. Components that use the colour
tokens change by themselves, so avoid fixed colours such as `text-white`.

## Adding a page

1. Create a folder with a `page.tsx` in `src/app/`.
2. Use `SiteShell` (marketing) or `DashboardShell` (dashboard) from `src/components/layout/`.
3. Use `font-display` for headings.
4. Use colour tokens such as `text-(--text-primary)` and `bg-(--bg-surface)`.
5. End internal links with a slash (`/your-page/`), which is how the static export
   names its folders.
