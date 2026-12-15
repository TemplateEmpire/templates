import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "API Keys",
};

export default function ApiKeysLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
