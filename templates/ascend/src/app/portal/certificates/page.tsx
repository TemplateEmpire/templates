import type { Metadata } from "next";
import { Award, ExternalLink, Download, Shield } from "lucide-react";
import { credentials } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { alternates: { canonical: "/portal/certificates/" }, title: "My Certificates" };

/* Filter to the current learner's creds */
const myCerts = credentials.filter((c) => c.employeeId === "tm-001");

export default function PortalCertificatesPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-(--text-primary) mb-6">My Certificates</h1>

      {myCerts.length === 0 ? (
        <div className="panel p-10 text-center">
          <Award className="h-12 w-12 text-(--text-tertiary) mx-auto mb-4" aria-hidden />
          <p className="text-sm text-(--text-secondary)">
            You haven&apos;t earned any certificates yet. Keep learning!
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {myCerts.map((cert) => (
            <div key={cert.id} className="panel p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-(--brand-indigo-muted) shrink-0">
                  <Award className="h-7 w-7 text-(--brand-accent-text)" aria-hidden />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-(--text-primary) mb-1">{cert.title}</h3>
                  <p className="text-xs text-(--text-tertiary) mb-2">
                    Issued by {cert.issuer} &middot; {cert.issuedDate}
                  </p>
                  {cert.verified && (
                    <Badge variant="active" className="text-[9px] mb-3">
                      <Shield className="h-2.5 w-2.5 mr-0.5" aria-hidden />
                      Verified
                    </Badge>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm">
                      <Download className="h-3 w-3 mr-1" aria-hidden /> Download
                    </Button>
                    <Button variant="ghost" size="sm">
                      <ExternalLink className="h-3 w-3 mr-1" aria-hidden /> Share on LinkedIn
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
