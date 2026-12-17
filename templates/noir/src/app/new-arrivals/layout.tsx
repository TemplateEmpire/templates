import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/new-arrivals/" }, title: "New Arrivals", description: "The latest from Noir: new styles and pieces that have just landed." };
export default function NewArrivalsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
