import type { Metadata } from "next";
export const metadata: Metadata = {
  alternates: { canonical: "/dmca/" },
  title: "DMCA Policy",
  description: "SpendArc's DMCA notice and designated copyright agent information.",
};
export default function DmcaLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
