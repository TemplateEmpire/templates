import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/careers/" }, title: "Careers", description: "Join the Crewholt team and help shape the future of HR and people operations." };
export default function CareersLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
