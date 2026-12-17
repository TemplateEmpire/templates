import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { TwoFactorContent } from "@/components/sections/two-factor-content";

export const metadata: Metadata = {
  title: "Two-Factor Authentication",
  description: "Verify your identity with a 6-digit authentication code.",
};

export default function TwoFactorPage() {
  return (
    <SiteShell>
      <TwoFactorContent />
    </SiteShell>
  );
}
