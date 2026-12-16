# Customisation guide: Tendholt

## Rebrand in five steps

### 1. Name, contact details and legal entity

Edit `SITE_CONFIG` in `src/lib/site-config.ts`.

- Product name, tagline, description and site address
- Contact emails and phone number
- `legalEntity`: fill in every `REPLACE WITH ...` value
- `regions`: switch off any region you don't serve
- `compliance` and `cookieConsent`: see `COMPLIANCE.md`

Navigation links are in `NAV_LINKS` in `src/lib/site-config.ts`.

### 2. Colours

All colours are OKLCH custom properties in `src/app/globals.css`.

Change the hue (ships as `130`, sage green) on `--p-accent-400` to `--p-accent-800`. The chart colours (`--chart-1` to `--chart-5`) are set separately, so change those to match.

`--brand-accent`, `--brand-accent-hover` and `--brand-accent-text` hold the accent. The dark backgrounds (`--p-ink-*`) carry a slight olive tint; change their hue too if it clashes with your accent.

`--on-accent` is the text colour for anything filled with the accent. Check it against
your new accent: it needs a contrast ratio of at least 4.5:1.

`--tint` is white in dark mode and near-black in light mode. Use it for faint borders
and fills (`border-tint/10`, `bg-tint/5`) so they work in both themes.

Some files can't read CSS custom properties, such as the social sharing image. They use
the hex values in `BRAND` in `src/lib/tokens.ts`, so update those to match. `BRAND.glow` also sets the colour of the background glow.

### 3. Fonts

Fonts load through `next/font/google` in `src/app/layout.tsx`: **Poppins** for headings (`--font-poppins`), **Geist** for interface text (`--font-geist-sans`) and **Geist Mono** (`--font-geist-mono`).
Swap the imports for your own and keep the variable names, or rename them in
`globals.css` as well.

To host the fonts yourself, put the files in `public/fonts/` and use `next/font/local`:

```ts
import localFont from "next/font/local";

const poppins = localFont({
  src: "../../public/fonts/Poppins.woff2",
  variable: "--font-poppins",
});
```

### 4. Icons and sharing image

- `src/app/icon.svg` is the browser icon
- `src/app/opengraph-image.tsx` draws the social sharing image at build time

### 5. Sample content

Every name, price, figure and quote is made up. Work through `DEMO_CONTENT.md` and
replace it before you publish, and have your own lawyer check the legal pages.

### Blog covers

`src/components/ui/post-cover.tsx` draws the blog covers as SVG in your accent colour.
Replace it with images if you have them.

## Light and dark mode

The kit starts in dark mode, and visitors can switch. The choice is saved in
`localStorage` and applied before the page paints. Both sets of values are in
`globals.css`, with a separate block for each theme. Components that use the colour
tokens change by themselves, so avoid fixed colours such as `text-white`.

## Adding a page

1. Create a folder with a `page.tsx` in `src/app/`.
2. Use `Navbar` and `Footer` from `src/components/layout/`.
3. Use `font-display` for headings.
4. Use colour tokens such as `text-(--text-primary)` and `bg-(--bg-surface)`.
5. End internal links with a slash (`/your-page/`), which is how the static export
   names its folders.
