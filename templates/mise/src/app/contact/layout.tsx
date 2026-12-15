import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/contact/" }, title: "Contact", description: "Get in touch with the Mise team, sales, support, and partnership inquiries." };
export default function ContactLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
