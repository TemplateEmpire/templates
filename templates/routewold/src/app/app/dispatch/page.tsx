import type { Metadata } from "next";
import {
  DISPATCH_TASKS,
  DRIVERS,
  VEHICLES,
  SHIPMENTS,
} from "@/lib/mock-data";
import { DispatchBoard } from "./dispatch-board";

export const metadata: Metadata = {
  title: "Dispatch Board",
  description: "Assign and manage dispatch tasks for your fleet.",
};

export default function DispatchPage() {
  return (
    <DispatchBoard
      tasks={DISPATCH_TASKS}
      drivers={DRIVERS}
      vehicles={VEHICLES}
      shipments={SHIPMENTS}
    />
  );
}
