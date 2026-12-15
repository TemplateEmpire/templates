'use client';

/**
 * `InlineRoleSelect` — Phase 4 B3.
 *
 * Click-to-edit role cell. The component owns the optimistic `displayValue`
 * so the cell flips immediately on change; if the PATCH fails we revert and
 * surface a toast. Success → 1.2s flash highlight to confirm the write.
 *
 * Permission: when `canAssign === false` (i.e. actor lacks `roles:assign`),
 * the cell renders as a read-only badge — no select element, no click
 * handler, so the user sees their current limit at a glance.
 *
 * Why local + not generalised: only the role column gets inline-edit at TL.
 * A general inline-edit framework (tab navigation, validation per type, dirty
 * tracking) is overkill for one field; if a future template needs the same
 * UX for, say, an "owner" column, copying this 60-line component is faster
 * than maintaining an abstraction.
 */
import * as React from 'react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import type { AdminRoleSlug } from './types';

const ROLE_OPTIONS: Array<{ value: AdminRoleSlug; label: string }> = [
  { value: 'admin', label: 'Admin' },
  { value: 'editor', label: 'Editor' },
  { value: 'viewer', label: 'Viewer' },
];

const ROLE_LABEL: Record<AdminRoleSlug, string> = {
  admin: 'Admin',
  editor: 'Editor',
  viewer: 'Viewer',
};

const FLASH_MS = 1200;

export interface InlineRoleSelectProps {
  userId: string;
  currentRole: AdminRoleSlug;
  canAssign: boolean;
  /**
   * Called with the new slug. Resolves on success; rejects on failure so
   * the component reverts the optimistic value and shows the error toast.
   */
  onChange: (next: AdminRoleSlug) => Promise<void>;
}

export function InlineRoleSelect(props: InlineRoleSelectProps): React.ReactElement {
  const { userId, currentRole, canAssign, onChange } = props;
  const [displayValue, setDisplayValue] = React.useState<AdminRoleSlug>(currentRole);
  const [pending, setPending] = React.useState(false);
  const [flash, setFlash] = React.useState(false);

  // React 19 "store information from previous renders" pattern: when the
  // parent feeds a different `currentRole` (e.g. after a refetch), discard
  // the optimistic value. Setting state during render is supported as long
  // as it is conditional and converges — here it converges in one render
  // because `lastSeenRole` updates in the same pass.
  const [lastSeenRole, setLastSeenRole] = React.useState<AdminRoleSlug>(currentRole);
  if (lastSeenRole !== currentRole) {
    setLastSeenRole(currentRole);
    setDisplayValue(currentRole);
  }

  if (!canAssign) {
    return (
      <span
        className="inline-flex h-6 items-center rounded-full border border-border bg-muted/40 px-2 text-xs font-medium"
        data-slot="inline-role-readonly"
      >
        {ROLE_LABEL[displayValue]}
      </span>
    );
  }

  async function handleChange(next: AdminRoleSlug): Promise<void> {
    if (next === displayValue) return;
    const previous = displayValue;
    setDisplayValue(next);
    setPending(true);
    try {
      await onChange(next);
      setFlash(true);
      setTimeout(() => setFlash(false), FLASH_MS);
    } catch (err) {
      setDisplayValue(previous);
      toast.error('Failed to change role', {
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <select
      aria-label={`Role for user ${userId}`}
      value={displayValue}
      onChange={(e) => void handleChange(e.currentTarget.value as AdminRoleSlug)}
      onClick={(e) => e.stopPropagation()}
      disabled={pending}
      data-slot="inline-role-select"
      data-flash={flash ? 'true' : undefined}
      className={cn(
        'h-7 rounded border border-border bg-transparent px-2 text-xs transition-colors',
        flash && 'bg-status-success/15 border-status-success/50',
        pending && 'opacity-60',
      )}
    >
      {ROLE_OPTIONS.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
