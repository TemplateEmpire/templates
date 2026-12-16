import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Carbon Offsets",
};

export default function OffsetsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
