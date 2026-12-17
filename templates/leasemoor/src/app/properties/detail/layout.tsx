import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/properties/detail/" },
};

export default function PropertyDetailLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
