import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/two-factor/" },
  title: "Two-Factor Authentication",
  description: "Verify your identity with two-factor authentication to access ShieldOps.",
  robots: { index: false, follow: false },
};

export default function TwoFactorLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
