import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/about/" }, title: "About", description: "Learn how Rift is building the ultimate esports management platform for competitive gaming communities." };
export default function AboutLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
