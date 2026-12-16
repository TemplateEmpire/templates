import { ShieldCheck, ExternalLink, CalendarClock } from "lucide-react";
import type { Credential } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface CredentialCardProps {
  credential: Credential;
  className?: string;
}

export function CredentialCard({ credential, className }: CredentialCardProps) {
  const isExpired =
    credential.expiresDate !== null &&
    new Date(credential.expiresDate) < new Date();

  return (
    <article
      className={cn(
        "panel p-5 hover:shadow-md transition-shadow duration-200",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-(--brand-indigo-muted)">
          <ShieldCheck
            className="h-5 w-5 text-(--brand-accent-text)"
            aria-hidden
          />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-(--text-primary) leading-snug line-clamp-2">
            {credential.title}
          </h3>
          <p className="text-xs text-(--text-tertiary) mt-0.5">
            Issued by {credential.issuer}
          </p>
        </div>
        {credential.verified && (
          <Badge variant="active" className="shrink-0 text-[10px]">
            Verified
          </Badge>
        )}
      </div>

      {/* Dates */}
      <div className="flex items-center gap-2 text-xs text-(--text-secondary) mb-4">
        <CalendarClock className="h-3.5 w-3.5 shrink-0 text-(--text-tertiary)" aria-hidden />
        <span>Issued {credential.issuedDate}</span>
        {credential.expiresDate ? (
          <>
            <span className="text-(--text-tertiary)">·</span>
            <span className={isExpired ? "text-(--status-error)" : ""}>
              {isExpired ? "Expired" : "Expires"} {credential.expiresDate}
            </span>
          </>
        ) : (
          <>
            <span className="text-(--text-tertiary)">·</span>
            <span>No expiry</span>
          </>
        )}
      </div>

      {/* Category */}
      <div className="mb-4">
        <Badge variant="default" className="text-[10px]">
          {credential.category}
        </Badge>
      </div>

      {/* Footer — earner + link */}
      <div className="flex items-center justify-between pt-3 border-t border-(--border-default)">
        <div className="flex items-center gap-2">
          <Avatar
            name={credential.employeeName}
            initials={credential.initials}
            size="xs"
            color="var(--brand-indigo)"
          />
          <span className="text-xs text-(--text-secondary)">
            {credential.employeeName}
          </span>
        </div>
        <button
          type="button"
          className="flex items-center gap-1 text-xs text-(--brand-accent-text) underline underline-offset-2"
          aria-label={`View credential: ${credential.title}`}
        >
          <ExternalLink className="h-3 w-3" aria-hidden />
          View
        </button>
      </div>
    </article>
  );
}
