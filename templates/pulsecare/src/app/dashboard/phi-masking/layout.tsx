import type { Metadata } from "next";
export const metadata: Metadata = { title: "PHI Settings" };
export default function PhiMaskingLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
