import type { Metadata } from "next";
export const metadata: Metadata = { title: "Solutions", description: "Orbit solutions for startups, engineering agencies, and enterprise software teams." };
export default function SolutionsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
