import type { Metadata } from "next";
export const metadata: Metadata = { title: "Audiences" };
export default function AudiencesLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
