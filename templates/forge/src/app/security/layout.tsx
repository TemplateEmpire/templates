import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/security/" },
  title: "Security",
  description: "Forge security overview: encryption, SOC 2, responsible disclosure, and how to report a vulnerability. Your data and your users' data are our top priority.",
};

export default function SecurityLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
