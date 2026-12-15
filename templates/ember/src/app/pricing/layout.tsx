import type { Metadata } from "next";
import { buildFaqJsonLd, PRICING_FAQS } from "@/lib/faq";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Pricing",
  description: `Simple, transparent pricing for ${SITE_CONFIG.name}: email, automation and attribution in one console. Start free, scale as you grow.`,
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* FAQPage structured data for /pricing — static, kit-controlled JSON (no
          user input), server-rendered here so the client pricing page stays
          free of an inline <script>. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFaqJsonLd(PRICING_FAQS)) }}
      />
      {children}
    </>
  );
}
