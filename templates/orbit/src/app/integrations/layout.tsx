import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/integrations/" }, title: "Integrations", description: "Connect Orbit with GitHub, Slack, Figma, and your entire development toolchain." };
export default function IntegrationsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
