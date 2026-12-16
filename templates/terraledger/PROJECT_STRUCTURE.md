# Project structure

A Next.js App Router project, built as a static export. Every route is rendered
to HTML at build time.

```text
src/
  app/              Routes: marketing pages, dashboard, auth and legal pages
  components/       Page sections and shared UI
    analytics/      Consent-gated analytics loader
    blog/
    dashboard/      Dashboard widgets
    globe/
    layout/         Header, footer and navigation
    legal/
    marketing/      Landing page sections, header and footer
    providers/      Theme and scroll providers
    seo/
    ui/             Base components and effects
  config/           Site configuration
  hooks/            React hooks
  lib/              Design tokens, sample data and helpers
  types/
public/            Static files
```

Start with two files:

- `src/config/site.ts`: name, links, contact details and legal entity
- `src/app/globals.css`: colours, type scale and motion tokens
