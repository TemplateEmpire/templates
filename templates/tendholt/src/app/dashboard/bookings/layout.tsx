import type { Metadata } from "next";
export const metadata: Metadata = { title: "Bookings", robots: { index: false, follow: false } };
export default function BookingsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
