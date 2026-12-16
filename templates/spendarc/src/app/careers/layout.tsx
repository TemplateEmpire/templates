import type { Metadata } from "next";
export const metadata: Metadata = {
  alternates: { canonical: "/careers/" },
  title: "Careers",
  description: "Join SpendArc and help finance teams gain real-time control over business spending.",
};
export default function CareersLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
