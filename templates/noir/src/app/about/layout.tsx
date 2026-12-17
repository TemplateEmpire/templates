import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/about/" }, title: "About", description: "The story behind Noir: who we are, how we work and what we make." };
export default function AboutLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
