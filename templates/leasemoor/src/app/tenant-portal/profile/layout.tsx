import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Profile",
  description: "Update your contact information and notification preferences.",
  alternates: { canonical: "/tenant-portal/profile/" },
};

export default function TenantProfileLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
