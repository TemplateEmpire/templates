import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  // @aws-sdk/client-s3 is optional — only installed when UPLOAD_PROVIDER=s3.
  // Marking it external prevents Turbopack from failing on a missing module.
  serverExternalPackages: ['@aws-sdk/client-s3'],
};

export default nextConfig;
