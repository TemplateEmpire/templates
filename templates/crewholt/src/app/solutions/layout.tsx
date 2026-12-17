import type { Metadata } from "next";
export const metadata: Metadata = { title: "Solutions", description: "Crewholt solutions for HR teams at startups, mid-market companies, and enterprise organisations." };
export default function SolutionsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
