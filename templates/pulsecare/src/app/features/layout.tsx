import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Features",
  description: "Explore PulseCare's clinical features: patient timelines, scheduling, health metrics, and secure messaging.",
};
export default function FeaturesLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
