import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Vulnerabilities",
};

export default function VulnerabilitiesLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
