import type { Metadata } from "next";
export const metadata: Metadata = { title: "Assessments", robots: { index: false, follow: false } };
export default function AssessmentsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
