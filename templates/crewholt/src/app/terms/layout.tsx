import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/terms/" }, title: "Terms of Service", description: "Crewholt's terms of service governing use of the HR and people operations platform." };
export default function TermsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
