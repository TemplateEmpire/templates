import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/features/" }, title: "Features", description: "Explore Routewold's real-time tracking, route optimisation, driver management, and logistics analytics." };
export default function FeaturesLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
