import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CLI & SDK",
};

export default function CliSdkLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
