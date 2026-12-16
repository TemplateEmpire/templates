import type { Metadata } from "next";
export const metadata: Metadata = { title: "Track Shipment", description: "Track your Routewold shipment in real time with live location and delivery status updates." };
export default function TrackLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
