import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/solutions/telehealth/" },
  title: `Telehealth | ${SITE_CONFIG.name}`,
  description:
    "HD video visits with no app download, virtual waiting room, in-visit chart overlay, e-prescribing, and 99.9% uptime SLA.",
};

export default function TelehealthLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
