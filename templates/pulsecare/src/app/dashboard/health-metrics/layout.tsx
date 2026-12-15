import type { Metadata } from "next";
export const metadata: Metadata = { title: "Health Metrics" };
export default function HealthMetricsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
