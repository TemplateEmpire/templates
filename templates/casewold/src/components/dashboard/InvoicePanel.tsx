/* DEMO_CONTENT
 * Invoice detail / create panel — slide-in from the right.
 */
"use client";

import { useMemo, useState } from "react";
import { FileText, Calendar, DollarSign, Briefcase, Hash, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  SlidePanel,
  PanelField,
  panelInputCls,
  panelSelectCls,
} from "./SlidePanel";
import type { Invoice, InvoiceStatus, Matter } from "@/lib/dashboard-data";

const INVOICE_STATUSES: InvoiceStatus[] = ["Draft", "Sent", "Paid", "Overdue"];

interface InvoiceDraft {
  matterId: string;
  issued: string;
  due: string;
  amount: string;
  status: InvoiceStatus;
}

function toDateInput(d: string): string {
  if (!d) return "";
  const date = new Date(d);
  return isNaN(date.getTime()) ? "" : date.toISOString().split("T")[0]!;
}

function fromDateInput(d: string): string {
  if (!d) return "";
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

interface InvoicePanelProps {
  invoice: Invoice | null;
  matters: Matter[];
  open: boolean;
  onClose: () => void;
  onSave: (updated: Invoice) => void;
  onCreate: (created: Invoice) => void;
}

export function InvoicePanel({ invoice, matters, open, onClose, onSave, onCreate }: InvoicePanelProps) {
  const isCreate = invoice === null;

  const initialDraft = useMemo<InvoiceDraft>(() => {
    if (invoice) {
      return {
        matterId: invoice.matterId,
        issued: toDateInput(invoice.issued),
        due: toDateInput(invoice.due),
        amount: String(invoice.amount),
        status: invoice.status,
      };
    }
    return {
      matterId: matters[0]?.id ?? "",
      issued: new Date().toISOString().split("T")[0]!,
      due: "",
      amount: "",
      status: "Draft",
    };
  }, [invoice, matters]);

  const [draft, setDraft] = useState<InvoiceDraft>(initialDraft);
  const [errors, setErrors] = useState<Partial<Record<keyof InvoiceDraft, string>>>({});

  function set<K extends keyof InvoiceDraft>(key: K, value: InvoiceDraft[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  const selectedMatter = matters.find((m) => m.id === draft.matterId);

  function validate(): boolean {
    const next: typeof errors = {};
    if (!draft.matterId) next.matterId = "Select a matter";
    if (!draft.issued) next.issued = "Issue date required";
    if (!draft.due) next.due = "Due date required";
    if (!draft.amount || isNaN(Number(draft.amount)) || Number(draft.amount) <= 0) {
      next.amount = "Enter a valid amount";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit() {
    if (!validate() || !selectedMatter) return;
    const amount = Number(draft.amount);
    if (isCreate) {
      const seq = String(Math.floor(Math.random() * 9000) + 1000);
      onCreate({
        id: `inv${Date.now()}`,
        number: `INV-2026-${seq}`,
        matterId: selectedMatter.id,
        matterName: selectedMatter.name,
        client: selectedMatter.client,
        issued: fromDateInput(draft.issued),
        due: fromDateInput(draft.due),
        amount,
        status: draft.status,
      });
    } else {
      onSave({
        ...invoice!,
        matterId: selectedMatter.id,
        matterName: selectedMatter.name,
        client: selectedMatter.client,
        issued: fromDateInput(draft.issued),
        due: fromDateInput(draft.due),
        amount,
        status: draft.status,
      });
    }
    onClose();
  }

  return (
    <SlidePanel
      open={open}
      onClose={onClose}
      title={isCreate ? "New invoice" : "Invoice details"}
      subtitle={!isCreate ? invoice?.number : undefined}
      icon={<FileText className="h-4 w-4" />}
      ariaLabel={isCreate ? "New invoice" : `Edit invoice: ${invoice?.number}`}
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={handleSubmit}>
            {isCreate ? "Create invoice" : "Save changes"}
          </Button>
        </>
      }
    >
      {/* Summary card (edit mode) */}
      {!isCreate && (
        <div className="mb-6 rounded-xl border border-tint/8 bg-(--bg-elevated) p-4">
          <p className="mb-1 text-xs text-(--text-secondary)">Amount</p>
          <p
            className="font-display text-2xl font-normal"
            style={{ color: "var(--brand-accent-text)" }}
          >
            ${invoice!.amount.toLocaleString("en-US")}
          </p>
          <p className="mt-2 text-xs text-(--text-tertiary)">
            {invoice!.client} · {invoice!.matterName}
          </p>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:gap-4">
        <PanelField label="Matter" error={errors.matterId} icon={<Briefcase className="h-3.5 w-3.5" />}>
          <select
            value={draft.matterId}
            onChange={(e) => set("matterId", e.target.value)}
            className={panelSelectCls()}
          >
            {matters.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </PanelField>

        {selectedMatter && (
          <PanelField label="Client" icon={<Users className="h-3.5 w-3.5" />}>
            <input
              type="text"
              value={selectedMatter.client}
              readOnly
              className={`${panelInputCls()} opacity-60 cursor-default`}
            />
          </PanelField>
        )}

        <div className="grid grid-cols-2 gap-3">
          <PanelField label="Issued" error={errors.issued} icon={<Calendar className="h-3.5 w-3.5" />}>
            <input
              type="date"
              value={draft.issued}
              onChange={(e) => set("issued", e.target.value)}
              className={panelInputCls(!!errors.issued)}
            />
          </PanelField>
          <PanelField label="Due" error={errors.due} icon={<Calendar className="h-3.5 w-3.5" />}>
            <input
              type="date"
              value={draft.due}
              onChange={(e) => set("due", e.target.value)}
              className={panelInputCls(!!errors.due)}
            />
          </PanelField>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <PanelField label="Amount ($)" error={errors.amount} icon={<DollarSign className="h-3.5 w-3.5" />}>
            <input
              type="number"
              min={0}
              step={50}
              value={draft.amount}
              onChange={(e) => set("amount", e.target.value)}
              placeholder="e.g. 4275"
              className={panelInputCls(!!errors.amount)}
            />
          </PanelField>
          <PanelField label="Status">
            <select
              value={draft.status}
              onChange={(e) => set("status", e.target.value as InvoiceStatus)}
              className={panelSelectCls()}
            >
              {INVOICE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </PanelField>
        </div>

        {!isCreate && (
          <PanelField label="Invoice number" icon={<Hash className="h-3.5 w-3.5" />}>
            <input
              type="text"
              value={invoice!.number}
              readOnly
              className={`${panelInputCls()} opacity-50 cursor-default`}
            />
          </PanelField>
        )}
      </div>
    </SlidePanel>
  );
}
