import type { ReactNode } from "react";

/*
 * PageHeader — shared title/description/actions block for every /app/ page.
 *
 * Consistent typography (fs-2xl title, fs-sm subtitle) and spacing. Optional
 * `actions` slot renders on the right on wide screens and wraps below on
 * narrow ones. Optional `aside` slot renders to the right of the description
 * for inline badges ("4 of 6 vehicles active").
 */

interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  aside?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({ title, description, aside, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h1
          className="font-bold tracking-[-0.01em] text-[var(--text-primary)]"
          style={{ fontSize: "var(--fs-2xl)" }}
        >
          {title}
        </h1>
        {(description || aside) && (
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--text-tertiary)]">
            {description && <div>{description}</div>}
            {aside}
          </div>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>
      )}
    </div>
  );
}
