import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/careers/" }, title: "Careers", description: "Join the Orbit team: build tools that help engineering teams ship faster." };
export default function CareersLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
