import type { Metadata } from "next";
export const metadata: Metadata = { title: "A/B Testing" };
export default function AbTestingLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
