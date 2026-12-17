import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/heritage/" }, title: "Heritage", description: "Noir's heritage, founding story, and design lineage." };
export default function HeritageLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
