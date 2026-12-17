import type { Metadata } from "next";
import { LoginContent } from "@/components/auth/login-content";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sign in",
  description: `Sign in to your ${SITE_CONFIG.name} account.`,
};

export default function LoginPage() {
  return <LoginContent />;
}
