import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Access Control",
};

export default function AccessLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
