import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/contact/" }, title: "Contact", description: "Start a project with Motif. Tell us about your brand challenge." };
export default function ContactLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
