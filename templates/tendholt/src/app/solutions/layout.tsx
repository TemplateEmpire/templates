import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/solutions/" }, title: "Solutions", description: "Tendholt solutions for hair stylists, therapists, personal trainers, and all independent service professionals." };
export default function SolutionsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
