import type { Metadata } from "next";
export const metadata: Metadata = { title: "Recruitment", robots: { index: false, follow: false } };
export default function RecruitmentLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
