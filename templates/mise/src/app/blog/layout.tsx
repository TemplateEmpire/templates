import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/blog/" }, title: "Blog", description: "Food and beverage industry insights, restaurant management tips, and Mise product updates." };
export default function BlogLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
