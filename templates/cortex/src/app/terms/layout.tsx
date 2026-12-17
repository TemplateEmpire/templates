import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/terms/" }, title: "Terms of Service", description: "Cortex's terms of service governing use of the AI agent platform." };
export default function TermsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
