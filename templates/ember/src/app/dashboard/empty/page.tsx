"use client";

import { FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/config/site";

export default function EmptyPage() {
  return (
    <div className="flex items-center justify-center min-h-[60vh] animate-in fade-in zoom-in-95 duration-500">
      <div className="text-center max-w-sm">
        <div className="border-2 border-dashed border-(--border) rounded-2xl p-12 mb-0">
          <div className="w-16 h-16 rounded-2xl bg-(--muted) flex items-center justify-center mx-auto mb-5">
            <FolderOpen size={32} className="text-(--muted-fg)" />
          </div>
          <h2 className="font-display font-bold text-xl text-(--fg) mb-2">No projects yet</h2>
          <p className="text-sm text-(--muted-fg) leading-relaxed mb-6">
            Create your first project to get started building with {SITE_CONFIG.name}.
          </p>
          <div className="flex flex-col gap-2">
            <Button className="w-full">Create project</Button>
            <Button variant="ghost" className="w-full">
              Or import from GitHub
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
