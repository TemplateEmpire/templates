import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/privacy/" }, title: "Privacy Policy", description: "How Tendholt collects, uses, and protects your personal data." };
export default function PrivacyLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
