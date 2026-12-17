import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/faq/" }, title: "FAQ", description: "Frequently asked questions about Crewholt HR and people operations software." };
export default function FaqLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
