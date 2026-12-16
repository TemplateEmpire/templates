import type { Metadata } from "next";
export const metadata: Metadata = { title: "Solutions", description: "Ascend LMS solutions for corporate training, higher education, and professional development." };
export default function SolutionsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
