import type { Metadata } from "next";
import { TeamContent } from "@/components/dashboard/team-content";

export const metadata: Metadata = { title: "Team" };

export default function TeamPage() {
  return <TeamContent />;
}
