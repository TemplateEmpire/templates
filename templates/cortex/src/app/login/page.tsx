import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site";
import { LoginContent } from "@/components/sections/login-content";

export const metadata: Metadata = {
  title: "Sign in",
  description: `Sign in to your ${SITE_CONFIG.name} account.`,
};

export default function LoginPage() {
  return <LoginContent />;
}
