# Customisation guide: Routewold

## Rebrand in five steps

### 1. Name, contact details and legal entity

Edit `SITE` in `src/lib/site-config.ts`. Sample marketing content (features, pricing, testimonials, posts) lives in `src/lib/site.ts`.

- Product name, tagline, description and site address
- Contact emails and phone number
- `legalEntity`: fill in every `REPLACE WITH ...` value
- `regions`: switch off any region you don't serve
- `compliance` and `cookieConsent`: see `COMPLIANCE.md`

Navigation links are in `NAV_LINKS` and `APP_NAV_LINKS` in `src/lib/site.ts`.

### 2. Colours

All colours are OKLCH custom properties in `src/app/globals.css`.

Change the hue (ships as `118`, lime) on `--p-accent-400` to `--p-accent-700`, then update the `--status-in-transit-*` and `--status-out-for-delivery-*` values, which use the same hue.

`--accent`, `--accent-hover` and `--accent-text` hold the accent. Delays and warnings use a separate amber, and the other delivery statuses (`--status-*`) keep their own hues.

Text on accent-filled buttons is dark because the lime is bright. If your accent is
dark, change `--accent-foreground` so the contrast ratio stays at 4.5:1 or more.

Some files can't read CSS custom properties, such as the social sharing image. They use
the hex values in `BRAND` in `src/lib/tokens.ts`, so update those to match.

### 3. Fonts

Fonts load through `next/font/google` in `src/app/layout.tsx`: **Barlow** for headings (`--font-display`), **Geist** for interface text (`--font-sans`) and **Geist Mono** for tracking numbers (`--font-mono`).
Swap the imports for your own and keep the variable names, or rename them in
`globals.css` as well.

To host the fonts yourself, put the files in `public/fonts/` and use `next/font/local`:

```ts
import localFont from "next/font/local";

const barlow = localFont({
  src: "../../public/fonts/Barlow.woff2",
  variable: "--font-display",
});
```

### 4. Icons and sharing image

- `src/app/icon.svg` is the browser icon
- `src/app/opengraph-image.tsx` draws the social sharing image at build time

### 5. Sample content

Every name, price, figure and quote is made up. Work through `DEMO_CONTENT.md` and
replace it before you publish, and have your own lawyer check the legal pages.

## Light and dark mode

The kit starts in dark mode, and visitors can switch. The choice is saved in
`localStorage` and applied before the page paints. Both sets of values are in
`globals.css`, with a separate block for each theme. Components that use the colour
tokens change by themselves, so avoid fixed colours such as `text-white`.

## Adding a page

1. Create a folder with a `page.tsx` in `src/app/`.
2. Use `SiteShell` (marketing) or `AppShell` (operations console) from `src/components/layout/`.
3. Use `font-display` for headings.
4. Use colour tokens such as `text-(--text-primary)` and `bg-(--bg-surface)`.
5. End internal links with a slash (`/your-page/`), which is how the static export
   names its folders.
