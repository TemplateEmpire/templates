import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/about/" }, title: "About", description: "Learn how Tendholt helps independent service businesses run scheduling, payments, and client management beautifully." };
export default function AboutLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
