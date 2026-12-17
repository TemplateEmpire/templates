import type { Metadata } from "next";
import { Shield, Lock, Globe, FileCheck, Eye, Server } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Security",
  description: "Ascend security practices: encryption, compliance, and data protection.",
};

const practices = [
  { icon: Lock, title: "Encryption", description: "All data encrypted in transit (TLS 1.3) and at rest (AES-256). Database backups are encrypted with customer-specific keys on Enterprise plans." },
  { icon: Shield, title: "Access Control", description: "Role-based permissions for admins, instructors, managers, and learners. SAML and OIDC single sign-on on Enterprise plans." },
  { icon: Globe, title: "Data Residency", description: "Choose between EU (Frankfurt) and US (Virginia) data centres. Data never leaves your chosen region." },
  { icon: FileCheck, title: "Privacy Requests", description: "Export or erase a learner's record from one screen, with a dated log of who asked and who approved it." },
  { icon: Eye, title: "Audit Log", description: "Every change to a course, grade, or permission is recorded with the person, the time, and the previous value." },
  { icon: Server, title: "Infrastructure", description: "Runs across more than one availability zone, with monitoring, daily backups, and automated failover." },
];

export default function SecurityPage() {
  return (
    <SiteShell>
      <section className="cv-auto bg-(--bg-base)" style={{ paddingTop: 'clamp(4rem, 8vh, 10rem)', paddingBottom: 'clamp(2rem, 4vh, 5rem)' }}>
        <div className="mx-auto max-w-3xl px-4 text-center">
          <Badge variant="emerald" className="mb-4">Security</Badge>
          <h1 className="text-4xl font-bold text-(--text-primary) sm:text-5xl leading-tight">
            Enterprise-grade security by default
          </h1>
          <p className="mt-5 text-lg text-(--text-secondary) leading-relaxed">
            How Ascend protects learner records, from sign-in to backup.
          </p>
        </div>
      </section>

      <section className="cv-auto bg-(--bg-base)" style={{ paddingTop: 'clamp(2rem, 4vh, 5rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {practices.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="panel p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-(--brand-indigo-muted) mb-4">
                  <Icon className="h-5 w-5 text-(--brand-accent-text)" aria-hidden />
                </div>
                <h3 className="text-base font-semibold text-(--text-primary) mb-2">{p.title}</h3>
                <p className="text-sm text-(--text-secondary) leading-relaxed">{p.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </SiteShell>
  );
}
