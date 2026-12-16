import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/contact/" },
  title: "Contact",
  description:
    `Get in touch with the ${SITE_CONFIG.name} team. Sales inquiries, support, and partnership opportunities.`,
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
