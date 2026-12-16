import type { Metadata } from "next";
import Link from "next/link";
import { FolderOpen, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Empty State" };

export default function DashboardEmptyPage() {
  return (
    <div className="flex flex-1 items-center justify-center min-h-[calc(100vh-80px)] p-8">
      <div className="text-center max-w-md">
        <div className="flex justify-center mb-6">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-(--brand-indigo-muted)">
            <FolderOpen
              className="h-8 w-8 text-(--brand-accent-text)"
              aria-hidden
            />
          </span>
        </div>

        <h1 className="text-xl font-bold text-(--text-primary) mb-2">
          No learning paths yet
        </h1>
        <p className="text-sm text-(--text-secondary) leading-relaxed mb-8">
          Create your first learning path to start building structured skill
          development programmes for your team. It only takes a few minutes.
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/dashboard/course-builder/">
              Create a learning path
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" aria-hidden />
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/dashboard/">Back to overview</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
