import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/status/" },
  title: "Platform Status",
  description: "Live status for the Forge API, webhooks, dashboard, and CDN. Check uptime, incident history, and subscribe to status updates.",
};

export default function StatusLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
