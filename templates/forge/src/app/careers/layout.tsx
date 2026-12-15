import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/careers/" },
  title: "Careers",
  description: "Join the Forge team. We're building the developer platform for the next generation of software teams. Explore open roles in engineering, design, and product.",
};

export default function CareersLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
