import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Audit Logs",
};

export default function AuditLogsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
