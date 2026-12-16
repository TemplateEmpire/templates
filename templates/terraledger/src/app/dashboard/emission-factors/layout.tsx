import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Emission Factors",
};

export default function EmissionFactorsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
