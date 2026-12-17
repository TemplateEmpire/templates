# Project structure

A Next.js App Router project, built as a static export. Every route is rendered
to HTML at build time.

```text
src/
  app/              Routes: marketing pages, dashboard, auth and legal pages
  components/       Page sections and shared UI
    account/
    analytics/      Consent-gated analytics loader
    brand/
    cart/
    collection/
    demo/
    layout/         Header, footer and navigation
    lookbook/
    marketing/      Landing page sections, header and footer
    motion/
    product/        Product page layout
    providers/      Theme and scroll providers
    ui/             Base components and effects
    visual/
  hooks/            React hooks
  lib/              Design tokens, sample data and helpers
public/            Static files
```

Start with two files:

- `src/lib/site.ts`: name, links, contact details and legal entity
- `src/app/globals.css`: colours, type scale and motion tokens
