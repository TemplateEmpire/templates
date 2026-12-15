import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "API Playground",
};

export default function PlaygroundLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
