import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Portal Settings",
  description: "Manage your account, communication preferences, pharmacy, insurance, and privacy settings.",
};

export default function PortalSettingsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
