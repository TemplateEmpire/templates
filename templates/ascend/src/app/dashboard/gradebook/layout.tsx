import type { Metadata } from "next";
export const metadata: Metadata = { title: "Gradebook", robots: { index: false, follow: false } };
export default function GradebookLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
