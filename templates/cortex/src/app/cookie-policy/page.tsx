import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { LegalContent } from "@/components/sections/legal-content";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "How Cortex uses cookies and similar technologies.",
};

const SECTIONS = [
  { heading: "What Are Cookies", body: "Cookies are small text files stored on your device when you visit our website. They help us recognise your browser, remember preferences, and analyse site usage patterns. Cortex uses both session cookies (deleted when you close your browser) and persistent cookies (stored until they expire or you delete them)." },
  { heading: "Essential Cookies", body: "These cookies are required for the platform to function. They handle authentication sessions, CSRF protection, and load balancing. You cannot opt out of essential cookies as they are necessary for service delivery." },
  { heading: "Analytics Cookies", body: "We use privacy-respecting analytics to understand how users interact with the dashboard, documentation, and marketing pages. Analytics data is aggregated and never sold to third parties. You can opt out of analytics cookies via the cookie banner." },
  { heading: "Preference Cookies", body: "These cookies remember your settings such as theme preference (dark/light), sidebar collapse state, and timezone. They improve your experience by reducing repetitive configuration." },
  { heading: "Third-Party Cookies", body: "Cortex does not use advertising cookies. The only third-party cookies are from our authentication provider for SSO and our payment processor for checkout security." },
  { heading: "Managing Cookies", body: "You can manage cookies through your browser settings. Note that disabling essential cookies may prevent you from using the Cortex platform. For questions about our cookie practices, contact privacy@example.com." },
];

export default function CookiePolicyPage() {
  return (
    <SiteShell>
      <LegalContent title="Cookie Policy" lastUpdated="March 15, 2026" sections={SECTIONS} />
    </SiteShell>
  );
}
