import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Changelog",
  description: `Track every update, improvement, and new feature shipped by the ${SITE_CONFIG.name} team.`,
};

export default function ChangelogLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
