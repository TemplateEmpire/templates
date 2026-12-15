import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `About ${SITE_CONFIG.name}`,
  description:
    `Learn about ${SITE_CONFIG.name}'s mission to make quality healthcare accessible to everyone through modern telehealth technology.`,
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
