import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/forgot-password/" },
  title: "Reset Password",
  description: "Reset your ShieldOps account password.",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
