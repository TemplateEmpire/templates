import type { Metadata } from "next";
export const metadata: Metadata = { title: "Campaigns" };
export default function CampaignsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
