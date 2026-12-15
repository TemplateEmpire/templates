import type { Metadata } from "next";
export const metadata: Metadata = { title: "Content Calendar" };
export default function ContentCalendarLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
