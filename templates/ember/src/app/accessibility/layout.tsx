import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Accessibility",
  description: "Ember's commitment to accessibility and WCAG 2.2 AA compliance.",
};
export default function AccessibilityLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
