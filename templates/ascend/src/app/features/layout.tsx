import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/features/" }, title: "Features", description: "Explore Ascend's course creation, assessments, progress tracking, and learning analytics features." };
export default function FeaturesLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
