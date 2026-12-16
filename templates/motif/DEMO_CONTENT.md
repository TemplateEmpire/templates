# Demo Content Inventory: Motif

> **Every item below is fictional. Replace it before publishing.** Shipping Motif with the demo content intact misrepresents work that did not happen. It exposes you to legal, brand, and reputational risk.

All fictional content in the kit is prefixed with a `/* DEMO_CONTENT */` block comment. If you remove that comment during customisation, you are accepting responsibility for the content beneath it.

---

## Placeholder Names

These are the fictional entities that appear in the demo. Cross-check any replacement against real trademarks before using any of your own invented names.

| Name | Used for |
|------|----------|
| **Motif** | Studio brand (kit's own identity) |
| **Vellichor** | Case study 1: fictional acoustic-materials company |
| **Aura** | Case study 2: fictional algorithmic trading platform |
| **Kinetic** | Case study 3: fictional carbon-fibre bike brand |
| **Sonder Studio, Helix Labs** | Fictional award-winning legacy clients |
| **Alejandro Vos, Priya Ramanathan, Rafael Okonkwo** | Fictional client quotes |
| **Lena Haupt, Marcus Webb, Yuki Tanaka, Adaeze Obi, Theo Larsen, Sofia Méndez, James Okafor, Nina Eriksson** | Fictional team |

Do **not** retain any of these names when publishing.

---

## Content to Replace

### `src/lib/site.ts` and `src/lib/demo-content-data.ts`

| Export | What is fictional |
|--------|-------------------|
| `SITE` | Brand "Motif", tagline, description, `motif.example` URL |
| `LEGAL_ENTITY` | "Motif Studio Ltd", address placeholders |
| `CONTACT` | `new@`, `hello@`, `press@motif.example` |
| `OFFICES` | London + New York placeholders |
| `CASE_STUDIES` | Three entries (Vellichor, Aura, Kinetic), briefs, strategies, metrics, testimonials are all fictional |
| `SERVICES` | Brand / Digital / Motion deliverables lists are illustrative |
| `TEAM` | All 8 members fictional: names, roles, bios |
| `TESTIMONIALS` | All three quotes fictional, attributed to fictional people at fictional companies |
| `BLOG_POSTS` | All 4 journal posts fictional |
| `CLIENT_NAMES` | Marquee strip is illustrative: never keep a client name on your site without written permission |
| `STUDIO_STATS` | "40+ clients" calculated from fictional data |

### `src/app/about/page.tsx`

| Block | What is fictional |
|-------|-------------------|
| `VALUES` | Four values are Motif's demo positioning |
| `AWARDS` | Six award entries: all fictional, attributed to the demo case studies |
| Opening paragraph | Founding year, founders |

### `src/app/contact/page.tsx`

- Phone number (a fictional number: replace it or delete the row)
- Offices render from `OFFICES` in site.ts
- "Currently accepting projects" capacity note

### `src/app/privacy/page.tsx`, `src/app/terms/page.tsx`

Placeholder legal copy. **Replace with legal text reviewed by a qualified solicitor before publishing.** These pages are structural only. They are not legal advice.

### `src/app/blog/[slug]/page.tsx`

Blog article bodies are Motif-voice demo copy. Replace with your own editorial.

### Journal posts (`BLOG_POSTS`)

All four post bodies are demo Motif voice. Author attribution is to fictional team members. Replace with your real bylines.

---

## Voice Guide for Replacement Copy

The kit is tuned to a "radical restraint" voice. When writing your own replacement copy:

**Do:**
- Short declarative sentences.
- One idea per paragraph.
- Specifics over superlatives: "12ms reduction in execution time" beats "significantly faster."
- Direct subject–verb–object. No inversions.

**Don't:**
- Use "leverage," "empower," "unlock," "seamless," "cutting-edge," "revolutionary," "world-class," "best-in-class," "solutions," "holistic," "paradigm," "next-gen."
- Brag generically. Let the metric brag.
- Write taglines that could apply to any agency. "We tell stories" is not a tagline.

---

## Final Pre-Ship Audit

Run these from the kit root:

```bash
# 1. Any remaining demo flags?
grep -rn "DEMO_CONTENT" src/

# 2. Demo domain?
grep -rn "motif\.example" src/ public/

# 3. Placeholder addresses?
grep -rn "Example Street\|Example Avenue" src/

# 4. Demo team / client names - replace the list with yours
grep -rn "Vellichor\|Aura\|Kinetic\|Lena Haupt\|Marcus Webb" src/

# 5. Fictional legal entity?
grep -rn "Motif Studio Ltd" src/
```

Every match is something you need to replace. When all five greps return empty, you are publish-ready on content.
