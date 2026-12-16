import type { Metadata } from "next";
export const metadata: Metadata = {
  alternates: { canonical: "/security/" },
  title: "Security",
  description: "SpendArc's security architecture, encryption standards, and vulnerability disclosure program.",
};
export default function SecurityLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
