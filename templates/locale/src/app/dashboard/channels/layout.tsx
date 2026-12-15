import type { Metadata } from "next";
export const metadata: Metadata = { title: "Channels", robots: { index: false, follow: false } };
export default function ChannelsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
