import type { Metadata } from "next";
import { GeofenceBuilder } from "./geofence-builder";

export const metadata: Metadata = {
  title: "Geofences",
  description: "Define geographic boundaries and automate actions when vehicles enter or leave them.",
};

export default function GeofencesPage() {
  return <GeofenceBuilder />;
}
