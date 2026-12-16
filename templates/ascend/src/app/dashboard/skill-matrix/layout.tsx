import type { Metadata } from "next";
export const metadata: Metadata = { title: "Skill Matrix", robots: { index: false, follow: false } };
export default function SkillMatrixLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
