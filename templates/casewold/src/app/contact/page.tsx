import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";
import { ContactClient } from "./contact-client";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with the ${SITE_CONFIG.name} team. Questions, demos, enterprise pricing: we'd love to hear from you.`,
  openGraph: {
    title: `Contact | ${SITE_CONFIG.name}`,
    description: `Get in touch with the ${SITE_CONFIG.name} team. Questions, demos, enterprise pricing: we'd love to hear from you.`,
  },
};

export default function ContactPage() {
  return <ContactClient />;
}
