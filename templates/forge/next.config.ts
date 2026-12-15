import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  output: "export",
  productionBrowserSourceMaps: false,
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  devIndicators: false,
  outputFileTracingRoot: path.resolve(__dirname),
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
