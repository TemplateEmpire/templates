import type { Metadata } from 'next';
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Intake Forms | Patient Portal | ${SITE_CONFIG.name}`,
  description:
    'Complete your pre-visit intake forms online to reduce wait time at your appointment.',
};

export default function IntakeFormsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
