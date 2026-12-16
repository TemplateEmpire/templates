import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Features",
  description: "Explore SpendArc's virtual cards, multi-currency ledgers, expense tracking, and spend analytics.",
};
export default function FeaturesLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
