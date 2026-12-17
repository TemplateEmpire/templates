import type { Metadata } from "next";
import { EmptyContent } from "@/components/dashboard/empty-content";

export const metadata: Metadata = { title: "No agents yet" };

export default function EmptyPage() {
  return <EmptyContent />;
}
