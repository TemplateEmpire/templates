import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "DMCA Policy",
  description: "Ember's DMCA notice and designated copyright agent information.",
};
export default function DmcaLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
