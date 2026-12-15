import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Solutions",
  description: "PulseCare solutions for clinics, hospitals, and telehealth providers.",
};
export default function SolutionsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
