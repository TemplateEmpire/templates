import type { Metadata } from "next";
export const metadata: Metadata = { title: "Services", description: "Brand strategy, visual identity, web design, and campaign creative from Motif studio." };
export default function ServicesLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
