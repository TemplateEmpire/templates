import type { Metadata } from "next";
export const metadata: Metadata = { title: "Payroll", robots: { index: false, follow: false } };
export default function PayrollLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
