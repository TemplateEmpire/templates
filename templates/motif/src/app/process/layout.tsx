import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/process/" }, title: "Our Process", description: "How Motif approaches brand strategy, design, and delivery, from discovery to launch." };
export default function ProcessLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
