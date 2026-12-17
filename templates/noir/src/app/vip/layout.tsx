import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/vip/" }, title: "VIP Program", description: "Noir VIP membership: exclusive access, early drops, and member benefits." };
export default function VipLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
