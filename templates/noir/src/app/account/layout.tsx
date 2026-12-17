import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/account/" }, title: "My Account", description: "Manage your Noir account, orders, and preferences.", robots: { index: false, follow: false } };
export default function AccountLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
