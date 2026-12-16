import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/pricing/" },
  title: "Pricing",
  description:
    "Simple, transparent pricing for B2B expense management. Start free, upgrade as you grow. No hidden fees.",
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
