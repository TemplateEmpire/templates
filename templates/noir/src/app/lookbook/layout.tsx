import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/lookbook/" }, title: "Lookbook", description: "Noir seasonal lookbooks: styled photography and campaign imagery." };
export default function LookbookLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
