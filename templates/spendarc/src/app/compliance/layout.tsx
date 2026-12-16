import type { Metadata } from "next";
export const metadata: Metadata = {
  alternates: { canonical: "/compliance/" },
  title: "Compliance",
  description: "SpendArc's security controls, compliance frameworks, and data protection standards.",
};
export default function ComplianceLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
