import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/accessibility/" },
  title: "Accessibility Statement",
  description: "Forge is committed to ensuring digital accessibility for people with disabilities. Read our WCAG 2.2 AA accessibility statement and learn how to request accommodations.",
};

export default function AccessibilityLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
