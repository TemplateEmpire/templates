import type { Metadata } from "next";
import { ContextViewer } from "@/components/dashboard/context-viewer";

export const metadata: Metadata = { title: "Context Viewer" };

export default function ContextPage() {
  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="mb-2">
        <h1 className="text-2xl font-bold tracking-tight text-(--text-primary)">Context Viewer</h1>
        <p className="text-sm text-(--text-secondary) mt-1.5">
          Files and documents injected into active agent context windows.
        </p>
      </div>
      <ContextViewer />
    </div>
  );
}
