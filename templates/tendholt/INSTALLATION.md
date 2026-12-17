# Installation

## Prerequisites

- Node.js 22 or later
- pnpm. The kit pins a version in `package.json`, and Corepack installs it for you:

```bash
corepack enable
```

If Corepack is not available, use the [standalone pnpm installer](https://pnpm.io/installation).

## Setup

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

None are required. To set the optional ones, copy `.env.example` to `.env.local`:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 measurement ID. It loads only after a visitor accepts analytics cookies. |
| `NEXT_PUBLIC_DEMO_MODE` | Set to `true` while evaluating: shows dashboard shortcuts and adds `noindex`. Leave blank in production. |

## Build

```bash
pnpm build      # writes the static site to out/
pnpm dlx serve out # serves out/ locally
```

The build downloads fonts from Google through `next/font/google`, so the machine that runs `pnpm build` needs outbound HTTPS to `fonts.googleapis.com` and `fonts.gstatic.com`. To build offline, switch the imports in `src/app/layout.tsx` to `next/font/local`.

## Deploy

Upload `out/` to any static host. On Vercel, Netlify or Cloudflare Pages, use
`pnpm build` as the build command and `out` as the output directory.

## Security Headers

This kit is a **static export** (`output: 'export'`). It emits HTML/CSS/JS with no runtime server, so the app sends no HTTP response headers of its own. Set security headers **at your host/CDN** (per-host examples below).

> **Set headers in your host's config, not `next.config.ts` `headers()`.** For a static export, `next.config` `headers()` is inert on a generic static host (S3, nginx, GitHub Pages). It does anything only on Vercel, so relying on it is a false sense of security. Your host's native config (`vercel.json`, a `_headers` file, an nginx block, below) is explicit, portable, and what the examples here use.

### Recommended set

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'self'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

- **CSP `script-src`**: `'unsafe-inline'` is required by the inline theme-flash-prevention script (it runs before hydration, so it can't be externalised without a flash); `'unsafe-eval'` by some animation-library code paths. A static export can't issue per-request CSP nonces. To harden, try removing `'unsafe-eval'` and test (modern GSAP often does not need it), and replace the inline theme script with a hashed/external one to drop `'unsafe-inline'`.
- **Optional Google Analytics**: if you wire up `NEXT_PUBLIC_GA_ID`, GA is blocked by the CSP above unless you add its origins: `https://www.googletagmanager.com https://www.google-analytics.com` to `script-src`, `https://www.google-analytics.com` to `img-src`, and `https://www.google-analytics.com https://analytics.google.com https://region1.google-analytics.com` to `connect-src`.
- **`connect-src`** is `'self'` only: add the specific origins your app actually calls (e.g. the GA hosts above). Avoid a blanket `https:`: it lets an XSS exfiltrate to any origin.
- **Clickjacking**: `frame-ancestors 'self'` blocks cross-origin framing and supersedes the legacy `X-Frame-Options`; unlike XFO it takes an allow-list (e.g. `frame-ancestors 'self' https://your-other-site.com`) if you embed your own site. `X-XSS-Protection` is intentionally omitted (deprecated; CSP replaces it).
- **HSTS**: `includeSubDomains` enforces HTTPS on *every* subdomain for the full `max-age`; only keep it if all your subdomains are HTTPS.

### Per host

**Vercel**: `vercel.json` at the project root:

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "Content-Security-Policy", "value": "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'self'" },
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" },
        { "key": "Strict-Transport-Security", "value": "max-age=31536000; includeSubDomains" }
      ]
    }
  ]
}
```

**Netlify / Cloudflare Pages**: put a `_headers` file in **`public/`** (Next.js copies it into the `out/` build output; don't edit `out/` directly. It's regenerated each build):

```
/*
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'self'
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains
```

**nginx**: inside your `server { }` block:

```nginx
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'self'" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
```

After deploying, verify with [securityheaders.com](https://securityheaders.com) or DevTools → Network → Headers.

## Troubleshooting

### Port 3000 is in use

```bash
pnpm dev -p 3001
```

### Styles do not appear

Check that `postcss.config.mjs` still lists the `@tailwindcss/postcss` plugin,
then delete `.next` and restart.

### TypeScript errors after changing packages

Delete `tsconfig.tsbuildinfo` and run `pnpm typecheck` again.
