import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site";
import { ForgotPasswordContent } from "@/components/sections/forgot-password-content";

export const metadata: Metadata = {
  title: "Reset password",
  description: `Reset your ${SITE_CONFIG.name} account password.`,
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordContent />;
}
