import type { Metadata } from "next";
export const metadata: Metadata = { title: "Expenses" };
export default function ExpensesLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
