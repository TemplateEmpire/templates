import type { Metadata } from "next";
export const metadata: Metadata = { title: "Blog", description: "AI agent engineering insights, product updates, and Cortex platform news." };
export default function BlogLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
