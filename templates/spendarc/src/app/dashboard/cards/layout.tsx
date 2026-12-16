import type { Metadata } from "next";
export const metadata: Metadata = { title: "Virtual Cards" };
export default function CardsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
