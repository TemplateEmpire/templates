import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/sale/" }, title: "Sale", description: "The Noir sale: discounted pieces from current and past seasons." };
export default function SaleLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
