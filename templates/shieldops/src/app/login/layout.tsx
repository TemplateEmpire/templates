import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/login/" },
  title: "Sign In",
  description: "Sign in to your ShieldOps security operations platform.",
  robots: { index: false, follow: false },
};

export default function LoginLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
