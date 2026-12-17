import type { Metadata } from "next";
export const metadata: Metadata = { title: "Collections", description: "Explore Noir's curated fashion collections." };
export default function CollectionLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
