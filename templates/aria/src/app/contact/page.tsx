/* DEMO_CONTENT */
/*
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 */

import type { Metadata } from "next";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import {
  ContactFormSection,
  ContactHero,
  ContactMethodsGrid,
} from "@/components/contact/contact-page-parts";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with the ${SITE_CONFIG.name} team for sales, support, and general enquiries.`,
};

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">
      <ContactHero />
      <ContactMethodsGrid />
      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />
      <ContactFormSection />
      </main>
      <Footer />
    </>
  );
}
