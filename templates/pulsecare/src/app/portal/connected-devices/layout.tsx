import type { Metadata } from 'next';
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Connected Devices | Patient Portal | ${SITE_CONFIG.name}`,
  description:
    'Sync your wearables and health devices to share real-time data with your care team.',
};

export default function ConnectedDevicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
