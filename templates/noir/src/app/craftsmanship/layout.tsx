import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/craftsmanship/" }, title: "Craftsmanship", description: "Noir's commitment to craft: materials, construction, and quality standards." };
export default function CraftsmanshipLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
