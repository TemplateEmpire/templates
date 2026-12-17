import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Maintenance Requests",
  description: "Submit or track your maintenance requests through the Leasemoor tenant portal.",
  alternates: { canonical: "/tenant-portal/maintenance/" },
};

export default function TenantMaintenanceLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
