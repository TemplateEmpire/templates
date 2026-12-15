'use client';

/**
 * `InviteUserModal` — admin invites a new user (Phase 4 B2).
 *
 * Submits to POST /api/admin/users/invite. The route creates a pending user
 * row + magic-link token and fires the invite email; this modal closes on
 * success and notifies the parent so the table refreshes.
 *
 * Form validation is intentionally light here — the heavy lifting is the
 * server-side Zod schema (`inviteUserSchema`). The modal surfaces server
 * errors in a banner rather than re-implementing the rules.
 */
import { useState, useId, type FormEvent } from 'react';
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
import type { AdminRoleSlug } from './types';

const ROLE_OPTIONS: Array<{ value: AdminRoleSlug; label: string; description: string }> = [
  { value: 'admin', label: 'Admin', description: 'Full access to users, roles, data, and settings.' },
  { value: 'editor', label: 'Editor', description: 'Can read users and edit data; cannot manage roles.' },
  { value: 'viewer', label: 'Viewer', description: 'Read-only access: least-privilege default.' },
];

export interface InviteUserModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fetchWithAuth: (input: string, init?: RequestInit) => Promise<Response>;
  onInvited: () => void;
}

interface FormState {
  email: string;
  name: string;
  roleSlug: AdminRoleSlug;
}

const INITIAL_STATE: FormState = { email: '', name: '', roleSlug: 'viewer' };

export function InviteUserModal(props: InviteUserModalProps) {
  const { open, onOpenChange, fetchWithAuth, onInvited } = props;
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const emailId = useId();
  const nameId = useId();
  const roleId = useId();

  function reset(): void {
    setForm(INITIAL_STATE);
    setError(null);
    setSubmitting(false);
  }

  function handleClose(next: boolean): void {
    if (!next) reset();
    onOpenChange(next);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetchWithAuth('/api/admin/users/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.email.trim(),
          name: form.name.trim() || undefined,
          roleSlug: form.roleSlug,
        }),
      });
      if (res.ok) {
        onInvited();
        handleClose(false);
        return;
      }
      const body = (await res.json().catch(() => null)) as
        | { error?: { message?: string } }
        | null;
      setError(body?.error?.message ?? 'Failed to send invitation');
    } catch {
      setError('Failed to send invitation');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite a user</DialogTitle>
          <DialogDescription>
            Send a magic-link invitation. The recipient will set their own password.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor={emailId}>Email</Label>
            <Input
              id={emailId}
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
              disabled={submitting}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={nameId}>Name (optional)</Label>
            <Input
              id={nameId}
              type="text"
              autoComplete="name"
              value={form.name}
              onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
              disabled={submitting}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={roleId}>Role</Label>
            <select
              id={roleId}
              value={form.roleSlug}
              onChange={(e) =>
                setForm((s) => ({ ...s, roleSlug: e.target.value as AdminRoleSlug }))
              }
              disabled={submitting}
              className="border-input flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground">
              {ROLE_OPTIONS.find((o) => o.value === form.roleSlug)?.description}
            </p>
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
              onClick={() => handleClose(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Sending…' : 'Send invitation'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
