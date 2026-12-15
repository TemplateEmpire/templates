import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/about/" },
  title: "About",
  description: "Learn about Forge: the developer platform built for teams who ship fast. Meet the team behind the APIs, SDKs, and tools powering modern developer workflows.",
};

export default function AboutLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
