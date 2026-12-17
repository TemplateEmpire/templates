import type { Metadata } from "next";
import Link from "next/link";
import { Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Empty State" };

export default function EmptyPage() {
  return (
    <div className="flex flex-1 items-center justify-center p-12 min-h-[60vh]">
      <div className="text-center max-w-xs">
        <span
          className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-(--brand-rose-muted) mx-auto mb-5"
          aria-hidden="true"
        >
          <Inbox
            className="h-7 w-7 text-(--brand-rose)"
            strokeWidth={1.5}
          />
        </span>
        <h1
          className="font-bold text-(--text-primary)"
          style={{ fontSize: "var(--step-2)" }}
        >
          Nothing here yet
        </h1>
        <p className="mt-2 text-sm text-(--text-secondary) leading-relaxed">
          This section is empty. Start by adding employees or importing your
          team data.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <Button variant="default" asChild>
            <Link href="/dashboard/directory/">Go to Directory</Link>
          </Button>
          <Button variant="secondary" asChild>
            <Link href="/dashboard/">Back to Overview</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
