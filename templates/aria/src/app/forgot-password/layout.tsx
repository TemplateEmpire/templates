import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

// The forgot-password page is a Client Component (interactive reset form),
// so it can't export `metadata` itself. This passthrough server layout
// supplies the route metadata; the title inherits the root
// `%s | ${name}` template, giving "Reset Password | Aria". Auth surfaces
// are kept out of search indexes.
export const metadata: Metadata = {
  title: "Reset Password",
  description: `Reset the password for your ${SITE_CONFIG.name} account.`,
  robots: { index: false, follow: false },
};

export default function ForgotPasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
