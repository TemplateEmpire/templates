import type { Metadata } from "next";
export const metadata: Metadata = { title: "Certificates", robots: { index: false, follow: false } };
export default function CertificatesLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
