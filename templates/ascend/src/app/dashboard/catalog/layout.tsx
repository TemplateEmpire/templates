import type { Metadata } from "next";
export const metadata: Metadata = { title: "Course Catalogue", robots: { index: false, follow: false } };
export default function CatalogLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
