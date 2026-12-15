'use client';

/**
 * `EditUserModal` — admin edits name / role / status (Phase 4 B2).
 *
 * Submits to PATCH /api/admin/users/[id]. The server diffs each field and
 * audit-logs only the columns that actually change. Email is read-only here —
 * email change is a password-reset-style flow we deliberately keep out of TL.
 */
import { useEffect, useId, useState, type FormEvent } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { AdminRoleSlug, AdminUserRow, AdminUserStatus } from './types';

const ROLE_OPTIONS: AdminRoleSlug[] = ['admin', 'editor', 'viewer'];
const STATUS_OPTIONS: AdminUserStatus[] = ['active', 'pending', 'suspended'];

export interface EditUserModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: AdminUserRow | null;
  fetchWithAuth: (input: string, init?: RequestInit) => Promise<Response>;
  onSaved: () => void;
}

interface FormState {
  name: string;
  roleSlug: AdminRoleSlug;
  status: AdminUserStatus;
}

function toForm(user: AdminUserRow): FormState {
  return {
    name: user.name,
    roleSlug: (ROLE_OPTIONS as readonly string[]).includes(user.role)
      ? (user.role as AdminRoleSlug)
      : 'viewer',
    status: user.status,
  };
}

function diff(initial: FormState, current: FormState): Partial<FormState> {
  const out: Partial<FormState> = {};
  if (initial.name !== current.name) out.name = current.name;
  if (initial.roleSlug !== current.roleSlug) out.roleSlug = current.roleSlug;
  if (initial.status !== current.status) out.status = current.status;
  return out;
}

export function EditUserModal(props: EditUserModalProps) {
  const { open, onOpenChange, user, fetchWithAuth, onSaved } = props;
  const [form, setForm] = useState<FormState | null>(null);
  const [initial, setInitial] = useState<FormState | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nameId = useId();
  const emailId = useId();
  const roleFieldId = useId();
  const statusId = useId();

  useEffect(() => {
    if (open && user) {
      const f = toForm(user);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- open/user-change pattern: prime form state from props the moment the modal becomes visible.
      setForm(f);
      setInitial(f);
      setError(null);
    } else if (!open) {
      setForm(null);
      setInitial(null);
      setError(null);
      setSubmitting(false);
    }
  }, [open, user]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!user || !form || !initial) return;
    const patches = diff(initial, form);
    if (Object.keys(patches).length === 0) {
      onOpenChange(false);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetchWithAuth(`/api/admin/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patches),
      });
      if (res.ok) {
        onSaved();
        onOpenChange(false);
        return;
      }
      const body = (await res.json().catch(() => null)) as
        | { error?: { message?: string } }
        | null;
      setError(body?.error?.message ?? 'Failed to save changes');
    } catch {
      setError('Failed to save changes');
    } finally {
      setSubmitting(false);
    }
  }

  if (!form || !user) {
    // Render an empty Dialog frame when not open so Radix transitions stay smooth.
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent />
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit user</DialogTitle>
          <DialogDescription>
            Change name, role, or status. Audit-logged for compliance.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor={nameId}>Name</Label>
            <Input
              id={nameId}
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((s) => (s ? { ...s, name: e.target.value } : s))}
              disabled={submitting}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={emailId}>Email</Label>
            <Input
              id={emailId}
              type="email"
              value={user.email}
              readOnly
              disabled
              className="opacity-70"
            />
            <p className="text-xs text-muted-foreground">
              Changing the email of an existing user is a separate flow.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor={roleFieldId}>Role</Label>
            <select
              id={roleFieldId}
              value={form.roleSlug}
              onChange={(e) =>
                setForm((s) =>
                  s ? { ...s, roleSlug: e.target.value as AdminRoleSlug } : s,
                )
              }
              disabled={submitting}
              className="border-input flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
            >
              {ROLE_OPTIONS.map((slug) => (
                <option key={slug} value={slug}>
                  {slug.charAt(0).toUpperCase() + slug.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor={statusId}>Status</Label>
            <select
              id={statusId}
              value={form.status}
              onChange={(e) =>
                setForm((s) => (s ? { ...s, status: e.target.value as AdminUserStatus } : s))
              }
              disabled={submitting}
              className="border-input flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
            {form.status === 'suspended' && (
              <p className="text-xs text-warning">
                Suspending will revoke all of this user&apos;s sessions immediately.
              </p>
            )}
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Saving…' : 'Save changes'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
