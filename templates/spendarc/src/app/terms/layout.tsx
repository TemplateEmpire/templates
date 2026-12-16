import type { Metadata } from "next";
export const metadata: Metadata = {
  alternates: { canonical: "/terms/" },
  title: "Terms of Service",
  description: "SpendArc terms of service governing use of the platform.",
};
export default function TermsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
