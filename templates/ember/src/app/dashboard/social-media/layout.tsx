import type { Metadata } from "next";
export const metadata: Metadata = { title: "Social Media" };
export default function SocialMediaLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
