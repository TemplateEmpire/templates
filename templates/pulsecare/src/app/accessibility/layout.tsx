import type { Metadata } from "next";
export const metadata: Metadata = {
  alternates: { canonical: "/accessibility/" },
  title: "Accessibility",
  description: "PulseCare's commitment to accessibility and WCAG 2.2 AA compliance for healthcare software.",
};
export default function AccessibilityLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
