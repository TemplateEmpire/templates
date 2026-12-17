import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/returns/" }, title: "Returns & Exchanges", description: "Noir's return policy and exchange process." };
export default function ReturnsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
