import type { Metadata } from "next";
export const metadata: Metadata = {
  alternates: { canonical: "/integrations/" },
  title: "Integrations",
  description: "Connect SpendArc with your accounting software, ERP, and payment providers.",
};
export default function IntegrationsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
