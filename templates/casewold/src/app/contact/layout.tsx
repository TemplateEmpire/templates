import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/contact/" }, title: "Contact", description: "Get in touch with the Casewold team for sales, support, and enterprise enquiries." };
export default function ContactLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
