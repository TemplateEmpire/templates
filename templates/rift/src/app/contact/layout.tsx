import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/contact/" }, title: "Contact", description: "Get in touch with the Rift team, partnerships, support, and enterprise inquiries." };
export default function ContactLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
