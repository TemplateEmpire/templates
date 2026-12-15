import type { Metadata } from "next";
export const metadata: Metadata = { title: "SEO" };
export default function SeoLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
