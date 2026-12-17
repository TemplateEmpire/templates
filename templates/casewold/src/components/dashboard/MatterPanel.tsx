/* DEMO_CONTENT
 * Matter detail / create panel — slide-in from the right.
 * All form actions update in-memory state; wire to your API before publishing.
 */
"use client";

import { useMemo, useState } from "react";
import { Scale, Calendar, DollarSign, Users, Briefcase, Hash } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  SlidePanel,
  PanelField,
  panelInputCls,
  panelSelectCls,
} from "./SlidePanel";
import type { Matter, MatterStatus, MatterType } from "@/lib/dashboard-data";

const MATTER_TYPES: MatterType[] = [
  "Litigation", "Corporate", "IP", "Family", "Probate", "Property", "Employment", "Regulatory",
];
const MATTER_STATUSES: MatterStatus[] = ["Intake", "Active", "Review", "Closing", "Closed"];

interface MatterDraft {
  name: string;
  client: string;
  type: MatterType;
  status: MatterStatus;
  partner: string;
  associate: string;
  deadline: string;
  totalFeeEstimate: string;
}

const EMPTY_DRAFT: MatterDraft = {
  name: "",
  client: "",
  type: "Litigation",
  status: "Intake",
  partner: "",
  associate: "",
  deadline: "",
  totalFeeEstimate: "",
};

function toDraft(m: Matter): MatterDraft {
  return {
    name: m.name,
    client: m.client,
    type: m.type,
    status: m.status,
    partner: m.partner,
    associate: m.associate,
    deadline: m.deadline,
    totalFeeEstimate: String(m.totalFeeEstimate),
  };
}

function daysUntil(dateStr: string): number {
  const target = new Date(dateStr);
  const now = new Date();
  return Math.max(0, Math.round((target.getTime() - now.getTime()) / 86_400_000));
}

interface MatterPanelProps {
  matter: Matter | null;
  open: boolean;
  onClose: () => void;
  onSave: (updated: Matter) => void;
  onCreate: (created: Matter) => void;
}

export function MatterPanel({ matter, open, onClose, onSave, onCreate }: MatterPanelProps) {
  const isCreate = matter === null;
  const initialDraft = useMemo(() => (matter ? toDraft(matter) : EMPTY_DRAFT), [matter]);
  const [draft, setDraft] = useState<MatterDraft>(initialDraft);
  const [errors, setErrors] = useState<Partial<Record<keyof MatterDraft, string>>>({});

  function set<K extends keyof MatterDraft>(key: K, value: MatterDraft[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validate(): boolean {
    const next: typeof errors = {};
    if (!draft.name.trim()) next.name = "Matter name is required";
    if (!draft.client.trim()) next.client = "Client name is required";
    if (!draft.partner.trim()) next.partner = "Partner is required";
    if (!draft.deadline) next.deadline = "Deadline is required";
    if (!draft.totalFeeEstimate || isNaN(Number(draft.totalFeeEstimate))) {
      next.totalFeeEstimate = "Enter a valid fee estimate";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;
    const feeEstimate = Number(draft.totalFeeEstimate);
    if (isCreate) {
      onCreate({
        id: `m${Date.now()}`,
        ref: `GV-2026-${String(Math.floor(Math.random() * 9000) + 1000)}`,
        name: draft.name.trim(),
        client: draft.client.trim(),
        type: draft.type,
        status: draft.status,
        partner: draft.partner.trim(),
        associate: draft.associate.trim(),
        opened: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
        deadline: draft.deadline,
        daysUntilDeadline: daysUntil(draft.deadline),
        unbilledHours: 0,
        totalFeeEstimate: feeEstimate,
        billedToDate: 0,
      });
    } else {
      onSave({
        ...matter!,
        name: draft.name.trim(),
        client: draft.client.trim(),
        type: draft.type,
        status: draft.status,
        partner: draft.partner.trim(),
        associate: draft.associate.trim(),
        deadline: draft.deadline,
        daysUntilDeadline: daysUntil(draft.deadline),
        totalFeeEstimate: feeEstimate,
      });
    }
    onClose();
  }

  const billedPct = matter
    ? Math.round((matter.billedToDate / matter.totalFeeEstimate) * 100)
    : 0;

  return (
    <SlidePanel
      open={open}
      onClose={onClose}
      title={isCreate ? "New matter" : "Matter details"}
      subtitle={!isCreate ? matter?.ref : undefined}
      icon={<Scale className="h-4 w-4" />}
      ariaLabel={isCreate ? "New matter" : `Edit matter: ${matter?.name}`}
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={handleSubmit}>
            {isCreate ? "Create matter" : "Save changes"}
          </Button>
        </>
      }
    >
      {/* Billing progress (edit mode only) */}
      {!isCreate && (
        <div className="mb-6 rounded-xl border border-tint/8 bg-(--bg-elevated) p-4">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="text-(--text-secondary)">Billed to date</span>
            <span className="font-semibold text-(--text-primary)">
              ${matter!.billedToDate.toLocaleString("en-US")} / ${matter!.totalFeeEstimate.toLocaleString("en-US")}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-tint/8">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${Math.min(100, billedPct)}%`, background: "var(--brand-accent)" }}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[10px] text-(--text-tertiary)">
            <span>{billedPct}% billed</span>
            {matter!.unbilledHours > 0 && <span>{matter!.unbilledHours}h unbilled</span>}
          </div>
        </div>
      )}

      {/* Form fields */}
      <div className="flex flex-col gap-3 sm:gap-4">
        <PanelField label="Matter name" error={errors.name}>
          <input
            type="text"
            value={draft.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="e.g. Harrison v. Meridian Corp"
            className={panelInputCls(!!errors.name)}
          />
        </PanelField>

        <PanelField label="Client" error={errors.client} icon={<Users className="h-3.5 w-3.5" />}>
          <input
            type="text"
            value={draft.client}
            onChange={(e) => set("client", e.target.value)}
            placeholder="Client name"
            className={panelInputCls(!!errors.client)}
          />
        </PanelField>

        <div className="grid grid-cols-2 gap-3">
          <PanelField label="Matter type">
            <select
              value={draft.type}
              onChange={(e) => set("type", e.target.value as MatterType)}
              className={panelSelectCls()}
            >
              {MATTER_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </PanelField>
          <PanelField label="Status">
            <select
              value={draft.status}
              onChange={(e) => set("status", e.target.value as MatterStatus)}
              className={panelSelectCls()}
            >
              {MATTER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </PanelField>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <PanelField label="Partner" error={errors.partner} icon={<Briefcase className="h-3.5 w-3.5" />}>
            <input
              type="text"
              value={draft.partner}
              onChange={(e) => set("partner", e.target.value)}
              placeholder="Lead partner"
              className={panelInputCls(!!errors.partner)}
            />
          </PanelField>
          <PanelField label="Associate">
            <input
              type="text"
              value={draft.associate}
              onChange={(e) => set("associate", e.target.value)}
              placeholder="Associate"
              className={panelInputCls()}
            />
          </PanelField>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <PanelField label="Deadline" error={errors.deadline} icon={<Calendar className="h-3.5 w-3.5" />}>
            <input
              type="date"
              value={draft.deadline ? new Date(draft.deadline).toISOString().split("T")[0] : ""}
              onChange={(e) => set("deadline", e.target.value)}
              className={panelInputCls(!!errors.deadline)}
            />
          </PanelField>
          <PanelField label="Fee estimate (£)" error={errors.totalFeeEstimate} icon={<DollarSign className="h-3.5 w-3.5" />}>
            <input
              type="number"
              min={0}
              step={500}
              value={draft.totalFeeEstimate}
              onChange={(e) => set("totalFeeEstimate", e.target.value)}
              placeholder="e.g. 25000"
              className={panelInputCls(!!errors.totalFeeEstimate)}
            />
          </PanelField>
        </div>

        {!isCreate && (
          <PanelField label="Reference" icon={<Hash className="h-3.5 w-3.5" />}>
            <input
              type="text"
              value={matter!.ref}
              readOnly
              className={`${panelInputCls()} opacity-50 cursor-default`}
            />
          </PanelField>
        )}
      </div>
    </SlidePanel>
  );
}
