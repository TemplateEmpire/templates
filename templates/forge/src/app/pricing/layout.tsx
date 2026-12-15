import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/pricing/" },
  title: "Pricing",
  description: "Simple, transparent pricing for every stage of your product. Start free, scale to enterprise. No hidden fees: just usage-based API pricing that grows with you.",
};

export default function PricingLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
