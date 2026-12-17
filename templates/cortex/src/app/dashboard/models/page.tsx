import type { Metadata } from "next";
import { ModelsContent } from "@/components/dashboard/models-content";

export const metadata: Metadata = { title: "Model Configuration" };

export default function ModelsPage() {
  return <ModelsContent />;
}
