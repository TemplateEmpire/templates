import type { Metadata } from "next";
export const metadata: Metadata = { title: "Ledger" };
export default function LedgerLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
