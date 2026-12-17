import type { Metadata } from "next";
import { LandingContent } from "@/components/sections/landing-content";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${SITE_CONFIG.name}: ${SITE_CONFIG.tagline}` },
  description: SITE_CONFIG.description,
  openGraph: {
    title: `${SITE_CONFIG.name}: ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.description,
    type: "website",
  },
};

export default function HomePage() {
  return <LandingContent />;
}
