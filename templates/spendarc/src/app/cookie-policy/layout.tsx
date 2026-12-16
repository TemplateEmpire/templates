import type { Metadata } from "next";
export const metadata: Metadata = {
  alternates: { canonical: "/cookie-policy/" },
  title: "Cookie Policy",
  description: "How SpendArc uses cookies and similar technologies.",
};
export default function CookiePolicyLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
