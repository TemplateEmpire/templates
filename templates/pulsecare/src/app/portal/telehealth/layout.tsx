import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Telehealth",
  description: "Join telehealth visits, check your setup, and review past virtual appointments.",
};

export default function TelehealthLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
