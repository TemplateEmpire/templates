import type { Metadata } from "next";
export const metadata: Metadata = { title: "Blog", description: "Esports insights, competitive gaming news, and Rift platform updates." };
export default function BlogLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
