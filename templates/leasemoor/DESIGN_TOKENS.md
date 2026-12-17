# Design tokens

This kit uses an **OKLCH colour system** with one main accent colour and a
dark and light theme. The token source of truth is
`src/app/globals.css`, where the accent and text custom properties (such as
`--brand-accent` and `--text-primary`) are defined.
`src/lib/tokens.ts` mirrors a few values for contexts that can't read CSS
variables (WebGL/Canvas, SSR) and must be kept in sync.

## Changing the accent
See `CUSTOMIZATION.md` for which tokens to change and which ones keep their own colours.

## Typography
Fonts are loaded through the framework's font pipeline for zero layout-shift
loading. See `src/app/layout.tsx`.
