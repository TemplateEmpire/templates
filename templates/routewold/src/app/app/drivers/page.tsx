import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { DRIVERS, VEHICLES, ROUTES } from "@/lib/mock-data";
import { DriversListView } from "./drivers-list-view";

export const metadata: Metadata = {
  title: "Driver Management",
  description: "Manage drivers, view performance scorecards, and track assignments.",
};

export default function DriversPage() {
  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        title="Driver Management"
        description={`${DRIVERS.length} drivers registered`}
        aside={
          <div className="flex gap-2">
            <Badge variant="blue">
              {DRIVERS.filter((d) => d.activeRouteId).length} On Route
            </Badge>
            <Badge variant="default">
              {DRIVERS.filter((d) => !d.activeRouteId).length} Available
            </Badge>
          </div>
        }
      />

      <DriversListView drivers={[...DRIVERS]} vehicles={[...VEHICLES]} routes={[...ROUTES]} />
    </div>
  );
}
