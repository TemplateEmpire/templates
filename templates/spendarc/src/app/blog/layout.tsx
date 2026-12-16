import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Blog",
  description: "Finance operations insights, product updates, and spend management best practices from SpendArc.",
};
export default function BlogLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
