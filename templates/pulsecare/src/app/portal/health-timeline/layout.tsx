import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Health Timeline",
  description: "View your complete medical history in chronological order, visits, labs, medications, and vitals.",
};

export default function HealthTimelineLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
