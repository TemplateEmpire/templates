import type { Metadata } from "next";
export const metadata: Metadata = { title: "Blog", description: "Business tips, scheduling advice, and Tendholt product updates for independent service professionals." };
export default function BlogLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
