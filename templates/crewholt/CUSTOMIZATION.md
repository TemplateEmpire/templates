# Customisation guide: Crewholt

## Rebrand in five steps

### 1. Name, contact details and legal entity

Edit `SITE_CONFIG` in `src/lib/site.ts`.

- Product name, tagline, description and site address
- Contact emails and phone number
- `legalEntity`: fill in every `REPLACE WITH ...` value
- `regions`: switch off any region you don't serve
- `compliance` and `cookieConsent`: see `COMPLIANCE.md`

Navigation links are in `NAV_LINKS` and `DASHBOARD_NAV_LINKS` in `src/lib/site.ts`.

### 2. Colours

All colours are OKLCH custom properties in `src/app/globals.css`.

Change `--p-accent-hue` at the top of `:root` (ships as `332`, rose). The accent ramp, buttons, links and glows follow it in both themes.

`--brand-rose`, `--brand-rose-hover` and `--brand-rose-muted` hold the accent. The name is historical: they follow the hue you set. The second accent (`--brand-coral`), employee statuses (`--status-*`) and department colours (`--viz-*`) keep their own hues.

`--bg-deep` is the text colour on anything filled with the accent. Check it against
your new accent: it needs a contrast ratio of at least 4.5:1.

Some files can't read CSS custom properties, such as the social sharing image. They use
the hex values in `BRAND` in `src/lib/tokens.ts`, so update those to match.

### 3. Fonts

Fonts load through `next/font/google` in `src/app/layout.tsx`: **Nunito** for headings (`--font-nunito`), **Geist** for interface text (`--font-geist-sans`) and **Inter** (`--font-inter`).
Swap the imports for your own and keep the variable names, or rename them in
`globals.css` as well.

To host the fonts yourself, put the files in `public/fonts/` and use `next/font/local`:

```ts
import localFont from "next/font/local";

const nunito = localFont({
  src: "../../public/fonts/Nunito.woff2",
  variable: "--font-nunito",
});
```

### 4. Icons and sharing image

- `src/app/icon.svg` is the browser icon
- `src/app/opengraph-image.tsx` draws the social sharing image at build time

### 5. Sample content

Every name, price, figure and quote is made up. Work through `DEMO_CONTENT.md` and
replace it before you publish, and have your own lawyer check the legal pages.

## Hero shapes and org chart

The floating shapes behind the hero (`HeroScene`) use Three.js, which can't read CSS
colours. They take theirs from `SCENE_COLORS` in `src/lib/tokens.ts`, and stay still for
visitors who ask for reduced motion.

The dashboard org chart is drawn from `orgNodes` in `src/lib/mock-data.ts`. Each person
has an `x` and `y` position, so move those when you change the structure.

## Light and dark mode

The kit starts in light mode, and visitors can switch. The choice is saved in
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
