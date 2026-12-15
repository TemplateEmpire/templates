import type { Metadata } from 'next';
import { MotionScope } from "@/components/layout/motion-scope";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Patient Portal | ${SITE_CONFIG.name}`,
  description:
    'Access your health records, appointments, messages, and lab results.',
};

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <MotionScope>{children}</MotionScope>;
}
