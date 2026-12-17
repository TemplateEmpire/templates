import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/about/" }, title: "About", description: "Learn about Cortex's mission to make AI agents accessible, reliable, and production-ready." };
export default function AboutLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
