import type { Metadata } from "next";
export const metadata: Metadata = { title: "Blog", description: "Legal technology insights, practice management tips, and Casewold product updates." };
export default function BlogLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
