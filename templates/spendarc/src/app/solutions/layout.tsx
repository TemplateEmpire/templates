import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Solutions",
  description: "SpendArc spend management solutions for startups, scale-ups, and enterprise finance teams.",
};
export default function SolutionsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
