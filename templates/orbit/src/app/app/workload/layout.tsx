import type { Metadata } from "next";
export const metadata: Metadata = { title: "Workload", robots: { index: false, follow: false } };
export default function WorkloadLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
