import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site";
import { RegisterContent } from "@/components/sections/register-content";

export const metadata: Metadata = {
  title: "Create account",
  description: `Create your free ${SITE_CONFIG.name} account and start orchestrating AI agents.`,
};

export default function RegisterPage() {
  return <RegisterContent />;
}
