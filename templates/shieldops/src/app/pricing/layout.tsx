import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/pricing/" },
  title: "Pricing",
  description: "Simple, transparent pricing for every team size. From individual analysts to enterprise SOC teams, ShieldOps scales with your security programme.",
};

export default function PricingLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
