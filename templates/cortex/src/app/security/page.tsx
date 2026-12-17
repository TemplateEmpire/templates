/* DEMO_CONTENT — This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */
import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { SecurityContent } from "@/components/sections/security-content";

export const metadata: Metadata = {
  title: "Security",
  description:
    "How Cortex protects your data: encryption, compliance-ready architecture, RBAC, PII redaction, and audit logging.",
};

export default function SecurityPage() {
  return (
    <SiteShell>
      <SecurityContent />
    </SiteShell>
  );
}
