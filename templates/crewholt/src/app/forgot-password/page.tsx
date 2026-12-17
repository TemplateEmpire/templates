import type { Metadata } from "next";
import { ForgotPasswordContent } from "@/components/auth/forgot-password-content";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Reset password",
  description: `Reset your ${SITE_CONFIG.name} account password.`,
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordContent />;
}
