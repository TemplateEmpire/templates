import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/blog/" }, title: "Blog", description: "Hospitality insights, property management tips, and Locale product updates." };
export default function BlogLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
