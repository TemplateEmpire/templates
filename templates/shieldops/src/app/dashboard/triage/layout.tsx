import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Alert Triage",
};

export default function TriageLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
