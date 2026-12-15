import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/features/" }, title: "Features", description: "Explore Locale's reservation management, channel syncing, guest communication, and property analytics." };
export default function FeaturesLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
