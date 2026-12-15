import type { Metadata } from "next";
export const metadata: Metadata = { title: "Provider Profile" };
export default function ProviderProfileLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
