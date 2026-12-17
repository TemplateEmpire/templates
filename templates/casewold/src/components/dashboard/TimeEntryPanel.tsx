/* DEMO_CONTENT
 * Time entry detail / create panel — slide-in from the right.
 */
"use client";

import { useMemo, useState } from "react";
import { Clock, Calendar, DollarSign, Briefcase, FileText, Hash } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  SlidePanel,
  PanelField,
  panelInputCls,
  panelSelectCls,
  panelTextareaCls,
} from "./SlidePanel";
import type { Matter, TimeEntry } from "@/lib/dashboard-data";

const TASK_CODES = ["L110", "L120", "A104", "A106", "B110", "C200"] as const;

interface TimeEntryDraft {
  date: string;
  matterId: string;
  description: string;
  hours: string;
  rate: string;
  taskCode: string;
  billed: boolean;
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

interface TimeEntryPanelProps {
  entry: TimeEntry | null;
  matters: Matter[];
  open: boolean;
  onClose: () => void;
  onSave: (updated: TimeEntry) => void;
  onCreate: (created: TimeEntry) => void;
}

export function TimeEntryPanel({ entry, matters, open, onClose, onSave, onCreate }: TimeEntryPanelProps) {
  const isCreate = entry === null;

  const initialDraft = useMemo<TimeEntryDraft>(() => {
    if (entry) {
      return {
        date: toDateInput(entry.date),
        matterId: entry.matterId,
        description: entry.description,
        hours: String(entry.hours),
        rate: String(entry.rate),
        taskCode: entry.taskCode,
        billed: entry.billed,
      };
    }
    return {
      date: new Date().toISOString().split("T")[0]!,
      matterId: matters[0]?.id ?? "",
      description: "",
      hours: "",
      rate: "285",
      taskCode: "L110",
      billed: false,
    };
  }, [entry, matters]);

  const [draft, setDraft] = useState<TimeEntryDraft>(initialDraft);
  const [errors, setErrors] = useState<Partial<Record<keyof TimeEntryDraft, string>>>({});

  function set<K extends keyof TimeEntryDraft>(key: K, value: TimeEntryDraft[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  const selectedMatter = matters.find((m) => m.id === draft.matterId);

  function validate(): boolean {
    const next: typeof errors = {};
    if (!draft.date) next.date = "Date required";
    if (!draft.matterId) next.matterId = "Select a matter";
    if (!draft.description.trim()) next.description = "Describe the work";
    if (!draft.hours || isNaN(Number(draft.hours)) || Number(draft.hours) <= 0) {
      next.hours = "Enter valid hours";
    }
    if (!draft.rate || isNaN(Number(draft.rate)) || Number(draft.rate) <= 0) {
      next.rate = "Enter valid rate";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit() {
    if (!validate() || !selectedMatter) return;
    const hours = Number(draft.hours);
    const rate = Number(draft.rate);
    if (isCreate) {
      onCreate({
        id: `t${Date.now()}`,
        date: fromDateInput(draft.date),
        matterId: selectedMatter.id,
        matterName: selectedMatter.name,
        description: draft.description.trim(),
        hours,
        rate,
        billed: draft.billed,
        taskCode: draft.taskCode,
      });
    } else {
      onSave({
        ...entry!,
        date: fromDateInput(draft.date),
        matterId: selectedMatter.id,
        matterName: selectedMatter.name,
        description: draft.description.trim(),
        hours,
        rate,
        billed: draft.billed,
        taskCode: draft.taskCode,
      });
    }
    onClose();
  }

  const value = Number(draft.hours || 0) * Number(draft.rate || 0);

  return (
    <SlidePanel
      open={open}
      onClose={onClose}
      title={isCreate ? "Add time entry" : "Edit time entry"}
      subtitle={!isCreate ? `${entry?.hours}h · $${(entry!.hours * entry!.rate).toLocaleString("en-US")}` : undefined}
      icon={<Clock className="h-4 w-4" />}
      ariaLabel={isCreate ? "Add time entry" : `Edit entry: ${entry?.description}`}
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={handleSubmit}>
            {isCreate ? "Add entry" : "Save changes"}
          </Button>
        </>
      }
    >
      {/* Live value display */}
      {value > 0 && (
        <div className="mb-6 rounded-xl border border-tint/8 bg-(--bg-elevated) p-4 text-center">
          <p className="mb-1 text-xs text-(--text-secondary)">Billable value</p>
          <p
            className="font-display text-2xl font-normal"
            style={{ color: "var(--brand-accent-text)" }}
          >
            ${value.toLocaleString("en-US")}
          </p>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:gap-4">
        <div className="grid grid-cols-2 gap-3">
          <PanelField label="Date" error={errors.date} icon={<Calendar className="h-3.5 w-3.5" />}>
            <input
              type="date"
              value={draft.date}
              onChange={(e) => set("date", e.target.value)}
              className={panelInputCls(!!errors.date)}
            />
          </PanelField>
          <PanelField label="Task code" icon={<Hash className="h-3.5 w-3.5" />}>
            <select
              value={draft.taskCode}
              onChange={(e) => set("taskCode", e.target.value)}
              className={panelSelectCls()}
            >
              {TASK_CODES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </PanelField>
        </div>

        <PanelField label="Matter" error={errors.matterId} icon={<Briefcase className="h-3.5 w-3.5" />}>
          <select
            value={draft.matterId}
            onChange={(e) => set("matterId", e.target.value)}
            className={panelSelectCls()}
          >
            {matters.filter((m) => m.status !== "Closed").map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </PanelField>

        <PanelField label="Description" error={errors.description} icon={<FileText className="h-3.5 w-3.5" />}>
          <textarea
            value={draft.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="e.g. Drafting witness statement: Day 2"
            rows={3}
            className={panelTextareaCls(!!errors.description)}
          />
        </PanelField>

        <div className="grid grid-cols-2 gap-3">
          <PanelField label="Hours" error={errors.hours} icon={<Clock className="h-3.5 w-3.5" />}>
            <input
              type="number"
              min={0}
              step={0.25}
              value={draft.hours}
              onChange={(e) => set("hours", e.target.value)}
              placeholder="e.g. 2.5"
              className={panelInputCls(!!errors.hours)}
            />
          </PanelField>
          <PanelField label="Rate ($/hr)" error={errors.rate} icon={<DollarSign className="h-3.5 w-3.5" />}>
            <input
              type="number"
              min={0}
              step={5}
              value={draft.rate}
              onChange={(e) => set("rate", e.target.value)}
              placeholder="e.g. 285"
              className={panelInputCls(!!errors.rate)}
            />
          </PanelField>
        </div>

        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-tint/8 bg-(--bg-elevated) px-3 py-2.5">
          <input
            type="checkbox"
            checked={draft.billed}
            onChange={(e) => set("billed", e.target.checked)}
            className="h-4 w-4 accent-(--brand-accent)"
          />
          <span className="text-sm text-(--text-primary)">Already billed</span>
        </label>
      </div>
    </SlidePanel>
  );
}
