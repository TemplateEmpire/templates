import type { Metadata } from "next";
export const metadata: Metadata = { title: "Reservations", robots: { index: false, follow: false } };
export default function ReservationsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
