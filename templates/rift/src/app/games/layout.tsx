import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/games/" }, title: "Games", description: "Supported titles and game-specific tournament formats on the Rift esports platform." };
export default function GamesLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
