import type { Metadata } from "next";
import { ROUTES, DRIVERS, VEHICLES } from "@/lib/mock-data";
import { RouteOptimizer } from "./route-optimizer";

export const metadata: Metadata = {
  title: "Route Optimiser",
  description: "Compare optimised vs unoptimised stop sequences, measure savings.",
};

export default function RouteOptimizerPage() {
  return (
    <RouteOptimizer routes={ROUTES} drivers={DRIVERS} vehicles={VEHICLES} />
  );
}
