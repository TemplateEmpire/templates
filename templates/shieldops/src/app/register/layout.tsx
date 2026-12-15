import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/register/" },
  title: "Create Account",
  description: "Create your ShieldOps account and start securing your organisation today.",
  robots: { index: false, follow: false },
};

export default function RegisterLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
