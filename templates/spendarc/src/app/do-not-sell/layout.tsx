import type { Metadata } from "next";
export const metadata: Metadata = {
  alternates: { canonical: "/do-not-sell/" },
  title: "Do Not Sell My Personal Information",
  description: "Exercise your California privacy rights under CCPA/CPRA.",
};
export default function DoNotSellLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
