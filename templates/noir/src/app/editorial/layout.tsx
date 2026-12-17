import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/editorial/" }, title: "Editorial", description: "Noir editorial: stories, styling, and creative direction." };
export default function EditorialLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
