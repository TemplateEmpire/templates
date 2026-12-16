import type { Metadata } from "next";
export const metadata: Metadata = { title: "Deliveries", robots: { index: false, follow: false } };
export default function DeliveriesLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
