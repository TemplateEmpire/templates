# Third-party notices

The MIT licence in this repository covers the template code. The items below
come from other people or have their own terms.

## Bundled fonts (SIL Open Font License 1.1)

| Template | Fonts | Licence text |
|---|---|---|
| Aria | Geist, Geist Mono, Space Grotesk | `templates/aria/src/app/fonts/OFL.txt` |
| Forge | Geist, JetBrains Mono | `templates/forge/public/fonts/OFL.txt` |
| Kiln | Sora | `templates/kiln/src/app/fonts/SORA-OFL.txt` |

PulseCare and TerraLedger get Geist from the `geist` npm package, and TerraLedger
gets Instrument Serif from `@fontsource/instrument-serif` (all OFL). The other templates
download their fonts from Google Fonts during the build.
None of those fonts are stored in this repository.

## Bundled code

- Base components in `src/components/ui` started from
  [shadcn/ui](https://github.com/shadcn-ui/ui), MIT, Copyright (c) 2023 shadcn.
  `src/app/shadcn.css` in Aria, Casewold, Locale, Mise, Rift and
  Tendholt is taken from the same
  project.

## Packages

Packages are installed from npm and are not stored here. Most are MIT, ISC or
Apache-2.0. One to know about:

- **GSAP** is free to use, including commercially, under its own
  [standard licence](https://gsap.com/standard-license), which is not an open
  source licence. Read it if you plan to build a visual animation tool.

## Images and video

- Product videos and screenshots in Aria, PulseCare, ShieldOps and TerraLedger are
  recordings of the templates themselves.
- The heartbeat videos in PulseCare (`heartbeat_pulse_*`) were generated with AI.
- The building and room drawings in Leasemoor and the garment drawings in Noir are
  original and covered by the MIT licence.
- The bank card video in SpendArc (`card_hero.webm`) was generated with AI.

All people, companies, quotes and figures in the templates are invented.
