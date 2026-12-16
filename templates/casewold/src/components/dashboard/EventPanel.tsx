/* DEMO_CONTENT
 * Calendar event detail / create panel — slide-in from the right.
 */
"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Clock, MapPin, Briefcase, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  SlidePanel,
  PanelField,
  panelInputCls,
  panelSelectCls,
} from "./SlidePanel";
import type { CalendarEvent, Matter } from "@/lib/dashboard-data";

const EVENT_TYPES: CalendarEvent["type"][] = ["Hearing", "Deadline", "Court Date", "Meeting", "Filing"];

interface EventDraft {
  title: string;
  matterId: string;
  date: string;
  time: string;
  type: CalendarEvent["type"];
  location: string;
}

interface EventPanelProps {
  event: CalendarEvent | null;
  matters: Matter[];
  open: boolean;
  onClose: () => void;
  onSave: (updated: CalendarEvent) => void;
  onCreate: (created: CalendarEvent) => void;
  defaultDate?: string;
}

export function EventPanel({ event, matters, open, onClose, onSave, onCreate, defaultDate }: EventPanelProps) {
  const isCreate = event === null;

  const initialDraft = useMemo<EventDraft>(() => {
    if (event) {
      return {
        title: event.title,
        matterId: event.matterId,
        date: event.date,
        time: event.time ?? "",
        type: event.type,
        location: event.location ?? "",
      };
    }
    return {
      title: "",
      matterId: matters[0]?.id ?? "",
      date: defaultDate ?? new Date().toISOString().split("T")[0]!,
      time: "",
      type: "Meeting",
      location: "",
    };
  }, [event, matters, defaultDate]);

  const [draft, setDraft] = useState<EventDraft>(initialDraft);
  const [errors, setErrors] = useState<Partial<Record<keyof EventDraft, string>>>({});

  function set<K extends keyof EventDraft>(key: K, value: EventDraft[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  const selectedMatter = matters.find((m) => m.id === draft.matterId);

  function validate(): boolean {
    const next: typeof errors = {};
    if (!draft.title.trim()) next.title = "Title is required";
    if (!draft.matterId) next.matterId = "Select a matter";
    if (!draft.date) next.date = "Date is required";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit() {
    if (!validate() || !selectedMatter) return;
    if (isCreate) {
      onCreate({
        id: `e${Date.now()}`,
        title: draft.title.trim(),
        matterId: selectedMatter.id,
        matterRef: selectedMatter.ref,
        date: draft.date,
        time: draft.time || undefined,
        type: draft.type,
        location: draft.location.trim() || undefined,
      });
    } else {
      onSave({
        ...event!,
        title: draft.title.trim(),
        matterId: selectedMatter.id,
        matterRef: selectedMatter.ref,
        date: draft.date,
        time: draft.time || undefined,
        type: draft.type,
        location: draft.location.trim() || undefined,
      });
    }
    onClose();
  }

  return (
    <SlidePanel
      open={open}
      onClose={onClose}
      title={isCreate ? "New event" : "Event details"}
      subtitle={!isCreate ? event?.matterRef : undefined}
      icon={<CalendarDays className="h-4 w-4" />}
      ariaLabel={isCreate ? "New event" : `Edit event: ${event?.title}`}
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={handleSubmit}>
            {isCreate ? "Create event" : "Save changes"}
          </Button>
        </>
      }
    >
      {/* Summary (edit mode) */}
      {!isCreate && (
        <div className="mb-6 rounded-xl border border-tint/8 bg-(--bg-elevated) p-4">
          <div className="flex items-center gap-2 text-xs">
            <span
              className="rounded-full px-2 py-0.5 font-semibold uppercase tracking-wider"
              style={{
                background: "color-mix(in oklch, var(--brand-accent) 15%, transparent)",
                color: "var(--brand-accent-text)",
              }}
            >
              {event!.type}
            </span>
            <span className="text-(--text-tertiary)">{event!.date}</span>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:gap-4">
        <PanelField label="Title" error={errors.title}>
          <input
            type="text"
            value={draft.title}
            onChange={(e) => set("title", e.target.value)}
            placeholder="e.g. Harrison: PTR Hearing"
            className={panelInputCls(!!errors.title)}
          />
        </PanelField>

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

        <div className="grid grid-cols-2 gap-3">
          <PanelField label="Type" icon={<Tag className="h-3.5 w-3.5" />}>
            <select
              value={draft.type}
              onChange={(e) => set("type", e.target.value as CalendarEvent["type"])}
              className={panelSelectCls()}
            >
              {EVENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </PanelField>
          <PanelField label="Date" error={errors.date} icon={<CalendarDays className="h-3.5 w-3.5" />}>
            <input
              type="date"
              value={draft.date}
              onChange={(e) => set("date", e.target.value)}
              className={panelInputCls(!!errors.date)}
            />
          </PanelField>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <PanelField label="Time (optional)" icon={<Clock className="h-3.5 w-3.5" />}>
            <input
              type="time"
              value={draft.time}
              onChange={(e) => set("time", e.target.value)}
              className={panelInputCls()}
            />
          </PanelField>
          <PanelField label="Location (optional)" icon={<MapPin className="h-3.5 w-3.5" />}>
            <input
              type="text"
              value={draft.location}
              onChange={(e) => set("location", e.target.value)}
              placeholder="e.g. Central Civil Court"
              className={panelInputCls()}
            />
          </PanelField>
        </div>
      </div>
    </SlidePanel>
  );
}
