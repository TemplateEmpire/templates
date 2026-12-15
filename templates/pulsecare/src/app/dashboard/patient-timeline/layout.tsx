import type { Metadata } from "next";
export const metadata: Metadata = { title: "Patient Timeline" };
export default function PatientTimelineLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
