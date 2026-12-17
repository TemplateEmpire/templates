import type { Metadata } from "next";
import { LogsContent } from "@/components/dashboard/logs-content";

export const metadata: Metadata = { title: "Run Logs" };

export default function LogsPage() {
  return <LogsContent />;
}
