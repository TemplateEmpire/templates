import type { Metadata } from "next";
import { KnowledgeBaseContent } from "@/components/dashboard/knowledge-base-content";

export const metadata: Metadata = { title: "Knowledge Base" };

export default function KnowledgeBasePage() {
  return <KnowledgeBaseContent />;
}
