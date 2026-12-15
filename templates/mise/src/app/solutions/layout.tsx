import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/solutions/" }, title: "Solutions", description: "Mise solutions for restaurants, cafes, bars, catering companies, and food service businesses." };
export default function SolutionsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
