import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/features/scheduling/" },
  title: `Intelligent Scheduling | ${SITE_CONFIG.name}`,
  description:
    "Real-time appointment scheduling with multi-provider calendars, automated reminders, waitlist intelligence, and patient self-scheduling.",
};

export default function SchedulingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
