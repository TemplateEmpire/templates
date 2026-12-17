import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/blog/" }, title: "Blog", description: "PropTech insights, property management tips, and Leasemoor product updates." };
export default function BlogLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
