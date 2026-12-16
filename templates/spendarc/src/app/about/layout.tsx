import type { Metadata } from "next";
export const metadata: Metadata = {
  alternates: { canonical: "/about/" },
  title: "About",
  description: "Learn about SpendArc's mission to give finance teams real-time visibility into every dollar.",
};
export default function AboutLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
