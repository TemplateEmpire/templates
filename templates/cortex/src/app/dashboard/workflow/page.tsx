import type { Metadata } from "next";
import { WorkflowContent } from "@/components/dashboard/workflow-content";

export const metadata: Metadata = { title: "Workflow Visualiser" };

export default function WorkflowPage() {
  return <WorkflowContent />;
}
