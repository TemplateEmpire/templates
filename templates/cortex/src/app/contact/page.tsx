import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { ContactContent } from "@/components/sections/contact-content";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with the Cortex team for sales, support, or partnership enquiries.",
};

export default function ContactPage() {
  return (
    <SiteShell>
      <ContactContent />
    </SiteShell>
  );
}
