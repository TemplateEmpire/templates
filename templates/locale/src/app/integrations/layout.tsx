import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/integrations/" }, title: "Integrations", description: "Connect Locale with Airbnb, Booking.com, Vrbo, and your favourite hospitality tools." };
export default function IntegrationsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
