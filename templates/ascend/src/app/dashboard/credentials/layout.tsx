import type { Metadata } from "next";
export const metadata: Metadata = { title: "Credentials", robots: { index: false, follow: false } };
export default function CredentialsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
