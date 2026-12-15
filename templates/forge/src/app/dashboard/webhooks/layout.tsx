import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Webhooks",
};

export default function WebhooksLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
