# Frequently asked questions

## Which framework versions does this kit use?

Next.js 16 (App Router), React 19 and Tailwind CSS v4, configured as a static
export. The README lists the exact versions.

## Can I use it for client work?

Yes. The kit is MIT licensed, so you can use it in commercial and client
projects, change it, and redistribute it. Keep the licence notice with the
source.

## Can I deploy to Vercel, Cloudflare Pages or Netlify?

Yes. `pnpm build` writes a static site to `out/`, so any static host works. See
`INSTALLATION.md` for recommended security headers.

## Does the build need network access?

Yes. `next/font/google` downloads the fonts from Google during the build and then serves them from your own site. Visitors never contact Google Fonts. Use `next/font/local` if you build offline.

## Is there a backend?

No. Sign-in, forms and dashboards run on sample data in the browser. Connect
them to your own services.

## Where do I report a bug?

Open an issue on the repository. The kits are provided as they are, without a
support service.
