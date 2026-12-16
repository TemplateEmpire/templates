import type { Metadata } from "next";
export const metadata: Metadata = { title: "Payments", robots: { index: false, follow: false } };
export default function PaymentsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
