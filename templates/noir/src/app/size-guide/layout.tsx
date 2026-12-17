import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/size-guide/" }, title: "Size Guide", description: "Noir sizing charts and fit guidance for all garment categories." };
export default function SizeGuideLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
