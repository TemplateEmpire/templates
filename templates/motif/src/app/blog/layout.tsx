import type { Metadata } from "next";
export const metadata: Metadata = { title: "Journal", description: "Design thinking, brand strategy insights, and Motif studio news." };
export default function BlogLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
