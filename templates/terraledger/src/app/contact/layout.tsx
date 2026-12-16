/* DEMO_CONTENT
 * Contact page metadata — `title` and `description` copy is illustrative
 * placeholder suitable for a climate-tech ESG product. Replace both
 * strings (or wire them through SITE_CONFIG fields) before publishing.
 * See DEMO_CONTENT.md.
 */
import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: '/contact/' },
  title: `Contact Sales | ${SITE_CONFIG.name}`,
  description: `Get in touch with the ${SITE_CONFIG.name} team. Talk to sales about carbon accounting, ESG reporting, and enterprise sustainability solutions.`,
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
