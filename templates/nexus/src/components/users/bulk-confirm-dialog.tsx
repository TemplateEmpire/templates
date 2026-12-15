'use client';

/**
 * `BulkConfirmDialog` — Phase 4 B3.
 *
 * Confirmation dialog for bulk Suspend / Activate / Delete. Reuses the
 * existing `<Dialog>` shadcn wrapper so the kit doesn't need a separate
 * `<AlertDialog>` primitive at TL — the visual difference is essentially
 * a destructive button colour, which we already handle via Button variants.
 *
 * Imperative open/close: parent owns whether the dialog is shown and the
 * payload (count + variant). On confirm, the parent runs the bulk operation;
 * on close (Escape, overlay click, Cancel) the dialog closes and the parent
 * keeps the selection so the admin can adjust without re-selecting.
 */
import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export type BulkOpVariant = 'activate' | 'suspend' | 'delete';

const COPY: Record<BulkOpVariant, { title: string; describe: (n: number) => string; confirm: string; destructive: boolean }> = {
  activate: {
    title: 'Activate users',
    describe: (n) => `Activate ${n} user${n === 1 ? '' : 's'}? They will be able to sign in immediately.`,
    confirm: 'Activate',
    destructive: false,
  },
  suspend: {
    title: 'Suspend users',
    describe: (n) =>
      `Suspend ${n} user${n === 1 ? '' : 's'}? All their active sessions will be revoked and they will be unable to sign in until reactivated.`,
    confirm: 'Suspend',
    destructive: true,
  },
  delete: {
    title: 'Delete users',
    describe: (n) =>
      `Permanently delete ${n} user${n === 1 ? '' : 's'}? This anonymises their PII, revokes all sessions, and cannot be undone.`,
    confirm: 'Delete',
    destructive: true,
  },
};

export interface BulkConfirmDialogProps {
  open: boolean;
  variant: BulkOpVariant;
  count: number;
  pending: boolean;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
}

export function BulkConfirmDialog(props: BulkConfirmDialogProps): React.ReactElement {
  const copy = COPY[props.variant];
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{copy.title}</DialogTitle>
          <DialogDescription>{copy.describe(props.count)}</DialogDescription>
        </DialogHeader>
        <div className="mt-4 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => props.onOpenChange(false)}
            disabled={props.pending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant={copy.destructive ? 'destructive' : 'default'}
            onClick={props.onConfirm}
            disabled={props.pending}
            data-slot="bulk-confirm"
          >
            {props.pending ? 'Working…' : copy.confirm}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
