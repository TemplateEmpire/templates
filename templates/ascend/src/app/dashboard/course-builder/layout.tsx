import type { Metadata } from "next";
export const metadata: Metadata = { title: "Course Builder", robots: { index: false, follow: false } };
export default function CourseBuilderLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
