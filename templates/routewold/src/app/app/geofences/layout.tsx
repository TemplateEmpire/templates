import type { Metadata } from "next";
export const metadata: Metadata = { title: "Geofences", robots: { index: false, follow: false } };
export default function GeofencesLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
