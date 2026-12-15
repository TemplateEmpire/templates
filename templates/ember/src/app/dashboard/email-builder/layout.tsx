import type { Metadata } from "next";
export const metadata: Metadata = { title: "Email Builder" };
export default function EmailBuilderLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
