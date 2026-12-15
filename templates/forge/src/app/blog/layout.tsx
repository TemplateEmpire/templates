import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog",
  description: "Engineering insights, product announcements, and deep dives from the Forge team. Stay up to date with the latest in API design, developer tooling, and platform engineering.",
};

export default function BlogLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
