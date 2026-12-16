# Customization Guide

## Brand Colors

All color tokens live in `src/app/globals.css` using the **OKLCH** color space.

### Primary (blue) palette

Search for `--primary` in the dark-mode `:root` block and the `.light` block. Replace both values with your brand color in OKLCH format:

```css
/* Dark mode */
--primary: oklch(0.65 0.16 250);        /* your brand hue */
--primary-foreground: oklch(0.96 0.008 250);

/* Light mode (.light) */
--primary: oklch(0.45 0.14 250);
--primary-foreground: oklch(0.97 0.008 250);
```

Adjust the hue angle (last number) to shift the entire palette. Keep lightness values similar to preserve contrast ratios.

### Transaction status colors

Defined once in the `:root` block (theme-invariant):

```css
--credit:  oklch(0.59 0.147 145);  /* green - income/positive */
--debit:   oklch(0.54 0.210 25);   /* red - expense/negative  */
--pending: oklch(0.70 0.155 60);   /* amber - processing      */
```

These tokens feed the `.badge-credit`, `.badge-debit`, and `.badge-pending` utility classes throughout the dashboard.

### Chart accent colors

```css
--chart-violet: oklch(0.55 0.19 293);
--chart-pink:   oklch(0.59 0.22 350);
--chart-teal:   oklch(0.60 0.14 175);
```

Light-mode overrides are in the `.light` block. Used by the analytics donut chart and any additional chart series.

---

## Typography

Fonts are configured in `src/app/layout.tsx`:

- **Plus Jakarta Sans**: large display headlines (weight 800, `--font-plus-jakarta`)
- **DM Sans**: sub-headings and UI labels (`--font-dm-sans`)
- **Inter**: body text and numeric data (`--font-inter`)

All three are loaded via `next/font/google` and injected as CSS custom properties used in the `@theme inline` block in `globals.css`.

To swap fonts:

1. Change the imports at the top of `layout.tsx`:
   ```ts
   import { YourDisplayFont, YourHeadingFont, YourBodyFont } from "next/font/google";
   ```
2. Update the `variable` names to match (`--font-plus-jakarta`, `--font-dm-sans`, `--font-inter`) or change the CSS variable references in `globals.css` under the `@theme inline` block.
3. Update `weight` arrays to include the weights your design requires.

The `.num` utility class in `globals.css` applies `tabular-nums` for aligned numeric columns. It explicitly uses `--font-inter`; update it if you change the body font.

### Offline / Air-Gapped Environments

`pnpm build` downloads fonts from Google Fonts CDN at build time (via `next/font/google`). If your build environment has no internet access:

1. Download the font files from [Google Fonts](https://fonts.google.com) for Plus Jakarta Sans, DM Sans, and Inter.
2. Place the `.woff2` files in `public/fonts/`.
3. Replace the `next/font/google` imports in `layout.tsx` with `next/font/local`:
   ```ts
   import localFont from "next/font/local";
   const inter = localFont({ src: "../../public/fonts/inter-variable.woff2", variable: "--font-inter" });
   ```
4. Repeat for each font family.

---

## Animation Timing

Motion tokens are defined in `globals.css`:

```css
--duration-fast:    150ms;
--duration-normal:  300ms;
--duration-slow:    500ms;
--duration-slower:  800ms;

--ease-out:       cubic-bezier(0.16, 1, 0.3, 1);
--ease-in-out:    cubic-bezier(0.45, 0, 0.55, 1);
--ease-spring:    cubic-bezier(0.34, 1.56, 0.64, 1);
--ease-cinematic: cubic-bezier(0.25, 0.46, 0.45, 0.94);
```

Increase durations for a more relaxed feel or decrease for snappier interactions. These tokens are used by both CSS animations and Motion (Framer Motion) components via `src/lib/motion.tsx`.

---

## Theme: Dark / Light Mode

Dark mode is the **default**. The toggle is implemented in `src/components/providers.tsx`.

- The `<html>` element starts with `class="dark"`.
- Theme preference is persisted to `localStorage` under the key `"theme"`.
- `ThemeScript` in `layout.tsx` prevents flash-of-wrong-theme on load.
- CSS tokens are split between `:root` (dark) and `.light` in `globals.css`.

To make light mode the default, change `"dark"` to `"light"` in:
1. `providers.tsx`: the `useState` initial value and `ThemeScript` default
2. `layout.tsx`: the `className="dark"` on `<html>`

---

## Adding / Removing Pages

This template uses the **Next.js App Router**. Each route is a folder under `src/app/`:

```
src/app/
  page.tsx              <- Landing page (/)
  pricing/page.tsx      <- /pricing
  about/page.tsx        <- /about
  blog/page.tsx         <- /blog
  dashboard/
    page.tsx            <- /dashboard
    ledger/page.tsx     <- /dashboard/ledger
    analytics/page.tsx  <- /dashboard/analytics
    ...
```

To add a page, create a new folder with a `page.tsx` default export. To remove one, delete the folder. Update navigation links in:
- `src/components/marketing/site-header.tsx`: marketing nav
- `src/components/dashboard/dashboard-shell.tsx`: dashboard sidebar

---

## Mock Data

All demo data (transactions, cards, invoices, blog posts) is in:

```
src/lib/finance-data.ts
```

Replace the exported arrays (`TRANSACTIONS`, `CARDS`, `INVOICES`, `BLOG_POSTS`, etc.) with your own data to customize the dashboard content. The data shapes are defined by TypeScript interfaces at the top of the file.

---

## Border Radius

A single token controls all corner radii:

```css
--radius: 0.375rem;   /* tight fintech corners */
```

Change this value in the `:root` block. The `@theme inline` block derives `--radius-sm` through `--radius-2xl` from it automatically.
