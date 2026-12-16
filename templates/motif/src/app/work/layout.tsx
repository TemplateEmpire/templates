import type { Metadata } from "next";
export const metadata: Metadata = { title: "Work", description: "Selected case studies and brand projects from the Motif portfolio." };
export default function WorkLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
