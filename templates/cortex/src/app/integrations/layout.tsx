import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/integrations/" }, title: "Integrations", description: "Connect Cortex with LLM providers, data sources, and enterprise tools." };
export default function IntegrationsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
