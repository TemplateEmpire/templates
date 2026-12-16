import type { Metadata } from "next";
import { credentials } from "@/lib/mock-data";
import { CredentialCard } from "@/components/dashboard/credential-card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Credentials" };

const verified = credentials.filter((c) => c.verified).length;
const expired = credentials.filter(
  (c) => c.expiresDate !== null && new Date(c.expiresDate) < new Date(),
).length;

export default function CredentialsPage() {
  return (
    <div className="p-6 lg:p-8 max-w-[1200px]">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-(--text-primary)">Credentials</h1>
        <p className="mt-1 text-sm text-(--text-secondary)">
          Earned certificates and verified badges for your team.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="panel p-4">
          <p className="text-2xl font-extrabold text-(--text-primary)">
            {credentials.length}
          </p>
          <p className="text-xs text-(--text-tertiary) mt-0.5">Total issued</p>
        </div>
        <div className="panel p-4">
          <p className="text-2xl font-extrabold text-(--brand-accent-text)">
            {verified}
          </p>
          <p className="text-xs text-(--text-tertiary) mt-0.5">Verified</p>
        </div>
        <div className="panel p-4">
          <p className="text-2xl font-extrabold text-(--status-error)">
            {expired}
          </p>
          <p className="text-xs text-(--text-tertiary) mt-0.5">Expired</p>
        </div>
      </div>

      {/* Filter strip (visual) */}
      <div className="flex flex-wrap gap-2 mb-5">
        <Badge variant="emerald">All</Badge>
        <Badge variant="default">Technical</Badge>
        <Badge variant="default">Leadership</Badge>
        <Badge variant="default">Data</Badge>
        <Badge variant="default">Design</Badge>
      </div>

      {/* Grid */}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {credentials.map((credential) => (
          <li key={credential.id}>
            <CredentialCard credential={credential} />
          </li>
        ))}
      </ul>
    </div>
  );
}
