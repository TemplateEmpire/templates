import type { NextConfig } from "next";
import path from "path";

// Security headers must be configured at the host/CDN layer for static exports
// (output: 'export' ignores Next.js headers() — see INSTALLATION.md for
// Vercel / Netlify / Cloudflare Pages / Nginx header config snippets).
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  productionBrowserSourceMaps: false,
  outputFileTracingRoot: path.resolve(__dirname),
  images: {
    unoptimized: true,
  },
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
