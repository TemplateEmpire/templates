import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  alternates: { canonical: '/register/' },
  title: "Create Account",
  description: `Start your 14-day ${SITE_CONFIG.name} free trial. Set up your hospitality workspace and start syncing channels in minutes.`,
  robots: { index: false, follow: false },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
