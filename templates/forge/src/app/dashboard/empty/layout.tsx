import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Empty State",
};

export default function EmptyLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
