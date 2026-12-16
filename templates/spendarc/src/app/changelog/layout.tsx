import type { Metadata } from "next";
export const metadata: Metadata = {
  alternates: { canonical: "/changelog/" },
  title: "Changelog",
  description: "SpendArc product updates, new features, and improvements.",
};
export default function ChangelogLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
