import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Data Pipeline",
};

export default function DataPipelineLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
