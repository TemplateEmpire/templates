import type { Metadata } from "next";
export const metadata: Metadata = { title: "Kanban", robots: { index: false, follow: false } };
export default function KanbanLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
