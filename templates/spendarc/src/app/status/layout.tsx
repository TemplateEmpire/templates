import type { Metadata } from "next";
export const metadata: Metadata = {
  alternates: { canonical: "/status/" },
  title: "System Status",
  description: "Real-time SpendArc platform status, uptime history, and incident reports.",
};
export default function StatusLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
