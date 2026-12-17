import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/integrations/" }, title: "Integrations", description: "Connect Crewholt with your HRIS, payroll, and productivity tools." };
export default function IntegrationsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
