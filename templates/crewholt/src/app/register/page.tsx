import type { Metadata } from "next";
import { RegisterContent } from "@/components/auth/register-content";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Get started free",
  description: `Create your ${SITE_CONFIG.name} account and start building a better people experience.`,
};

export default function RegisterPage() {
  return <RegisterContent />;
}
