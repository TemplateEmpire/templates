import Link from "next/link";
import { CreditCard } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";

export default function EmptyDashboardPage() {
  return (
    <DashboardShell>
      <div className="flex h-[60vh] flex-col items-center justify-center gap-6 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
          <CreditCard className="h-10 w-10 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">Nothing here yet</h1>
          <p className="mt-2 max-w-xs text-sm text-muted-foreground">
            Issue your first virtual card to start tracking spend and managing expenses.
          </p>
        </div>
        <Link href="/dashboard/cards/">
          <Button>Issue your first card</Button>
        </Link>
      </div>
    </DashboardShell>
  );
}
