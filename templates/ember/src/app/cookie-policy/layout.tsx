import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "How Ember uses cookies and similar technologies.",
};
export default function CookiePolicyLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
