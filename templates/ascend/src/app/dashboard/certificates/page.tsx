import type { Metadata } from "next";
import { Award, Download, ExternalLink, Shield } from "lucide-react";
import { credentials } from "@/lib/mock-data";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Certificate Management" };

export default function CertificatesPage() {
  return (
    <div className="p-6 lg:p-8 max-w-[1200px]">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-(--text-primary)">Certificate Management</h1>
          <p className="mt-1 text-sm text-(--text-secondary)">
            Issue, manage, and verify learner certificates.
          </p>
        </div>
        <Button size="sm">
          <Award className="h-3.5 w-3.5 mr-1.5" aria-hidden />
          Issue certificate
        </Button>
      </div>

      {/* Certificate templates */}
      <section className="mb-8">
        <h2 className="text-base font-semibold text-(--text-primary) mb-4">Templates</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {["Course Completion", "Skill Mastery", "Program Graduate"].map((template) => (
            <div key={template} className="panel p-5 flex flex-col items-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-(--brand-indigo-muted) mb-4">
                <Award className="h-8 w-8 text-(--brand-accent-text)" aria-hidden />
              </div>
              <h3 className="text-sm font-semibold text-(--text-primary) mb-1">{template}</h3>
              <p className="text-xs text-(--text-tertiary) mb-3">Customisable template</p>
              <Button variant="outline" size="sm">Preview</Button>
            </div>
          ))}
        </div>
      </section>

      {/* Issued certificates */}
      <section>
        <h2 className="text-base font-semibold text-(--text-primary) mb-4">Recently Issued</h2>
        <div className="panel divide-y divide-(--border-default)">
          {credentials.map((cred) => (
            <div key={cred.id} className="flex items-center gap-4 px-5 py-4">
              <Avatar name={cred.employeeName} initials={cred.initials} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-(--text-primary)">{cred.title}</p>
                <p className="text-xs text-(--text-tertiary)">
                  {cred.employeeName} &middot; Issued {cred.issuedDate}
                  {cred.expiresDate && ` &middot; Expires ${cred.expiresDate}`}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {cred.verified && (
                  <Badge variant="active" className="text-[9px]">
                    <Shield className="h-2.5 w-2.5 mr-0.5" aria-hidden />
                    Verified
                  </Badge>
                )}
                <button className="p-1.5 rounded-md hover:bg-(--bg-elevated) text-(--text-tertiary) hover:text-(--text-primary) transition-colors" aria-label="Download certificate">
                  <Download className="h-4 w-4" />
                </button>
                <button className="p-1.5 rounded-md hover:bg-(--bg-elevated) text-(--text-tertiary) hover:text-(--text-primary) transition-colors" aria-label="Share certificate">
                  <ExternalLink className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
