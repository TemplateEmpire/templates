import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/terms/" }, title: "Terms of Service", description: "Motif's terms of service governing use of the agency website and client services." };
export default function TermsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
