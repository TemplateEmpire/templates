/* DEMO_CONTENT
 * Contact detail / create panel — slide-in from the right.
 */
"use client";

import { useMemo, useState } from "react";
import { User, Building2, Mail, Phone, FileText, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  SlidePanel,
  PanelField,
  panelInputCls,
  panelSelectCls,
  panelTextareaCls,
} from "./SlidePanel";
import type { Contact } from "@/lib/dashboard-data";

const CONTACT_TYPES: Contact["type"][] = ["Client", "Counsel", "Expert", "Court"];

interface ContactDraft {
  name: string;
  company: string;
  email: string;
  phone: string;
  type: Contact["type"];
  practiceAreas: string;
  notes: string;
}

const EMPTY_DRAFT: ContactDraft = {
  name: "",
  company: "",
  email: "",
  phone: "",
  type: "Client",
  practiceAreas: "",
  notes: "",
};

interface ContactPanelProps {
  contact: Contact | null;
  open: boolean;
  onClose: () => void;
  onSave: (updated: Contact) => void;
  onCreate: (created: Contact) => void;
}

export function ContactPanel({ contact, open, onClose, onSave, onCreate }: ContactPanelProps) {
  const isCreate = contact === null;

  const initialDraft = useMemo<ContactDraft>(() => {
    if (!contact) return EMPTY_DRAFT;
    return {
      name: contact.name,
      company: contact.company,
      email: contact.email,
      phone: contact.phone,
      type: contact.type,
      practiceAreas: contact.practiceAreas.join(", "),
      notes: contact.notes,
    };
  }, [contact]);

  const [draft, setDraft] = useState<ContactDraft>(initialDraft);
  const [errors, setErrors] = useState<Partial<Record<keyof ContactDraft, string>>>({});

  function set<K extends keyof ContactDraft>(key: K, value: ContactDraft[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validate(): boolean {
    const next: typeof errors = {};
    if (!draft.name.trim()) next.name = "Name is required";
    if (!draft.email.trim()) next.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email)) next.email = "Enter a valid email";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;
    const practiceAreas = draft.practiceAreas
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (isCreate) {
      onCreate({
        id: `c${Date.now()}`,
        name: draft.name.trim(),
        company: draft.company.trim() || "Self",
        email: draft.email.trim(),
        phone: draft.phone.trim(),
        type: draft.type,
        matterCount: 0,
        practiceAreas,
        notes: draft.notes.trim(),
      });
    } else {
      onSave({
        ...contact!,
        name: draft.name.trim(),
        company: draft.company.trim() || "Self",
        email: draft.email.trim(),
        phone: draft.phone.trim(),
        type: draft.type,
        practiceAreas,
        notes: draft.notes.trim(),
      });
    }
    onClose();
  }

  return (
    <SlidePanel
      open={open}
      onClose={onClose}
      title={isCreate ? "Add contact" : "Contact details"}
      subtitle={!isCreate ? contact?.type : undefined}
      icon={<User className="h-4 w-4" />}
      ariaLabel={isCreate ? "Add contact" : `Edit contact: ${contact?.name}`}
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={handleSubmit}>
            {isCreate ? "Create contact" : "Save changes"}
          </Button>
        </>
      }
    >
      {/* Summary (edit mode) */}
      {!isCreate && (
        <div className="mb-6 flex items-center gap-4 rounded-xl border border-tint/8 bg-(--bg-elevated) p-4">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-base font-bold"
            style={{
              background: "color-mix(in oklch, var(--brand-accent) 15%, transparent)",
              color: "var(--brand-accent-text)",
              border: "1px solid color-mix(in oklch, var(--brand-accent) 25%, transparent)",
            }}
            aria-hidden="true"
          >
            {contact!.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-(--text-primary)">{contact!.name}</p>
            <p className="truncate text-xs text-(--text-tertiary)">
              {contact!.matterCount} {contact!.matterCount === 1 ? "matter" : "matters"}
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:gap-4">
        <PanelField label="Full name" error={errors.name} icon={<User className="h-3.5 w-3.5" />}>
          <input
            type="text"
            value={draft.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="e.g. Sarah Whitmore"
            className={panelInputCls(!!errors.name)}
          />
        </PanelField>

        <PanelField label="Company / firm" icon={<Building2 className="h-3.5 w-3.5" />}>
          <input
            type="text"
            value={draft.company}
            onChange={(e) => set("company", e.target.value)}
            placeholder="Leave blank for individual clients"
            className={panelInputCls()}
          />
        </PanelField>

        <PanelField label="Type" icon={<Tag className="h-3.5 w-3.5" />}>
          <select
            value={draft.type}
            onChange={(e) => set("type", e.target.value as Contact["type"])}
            className={panelSelectCls()}
          >
            {CONTACT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </PanelField>

        <div className="grid grid-cols-2 gap-3">
          <PanelField label="Email" error={errors.email} icon={<Mail className="h-3.5 w-3.5" />}>
            <input
              type="email"
              value={draft.email}
              onChange={(e) => set("email", e.target.value)}
              placeholder="email@example.com"
              className={panelInputCls(!!errors.email)}
            />
          </PanelField>
          <PanelField label="Phone" icon={<Phone className="h-3.5 w-3.5" />}>
            <input
              type="tel"
              value={draft.phone}
              onChange={(e) => set("phone", e.target.value)}
              placeholder="+44 7700 900000"
              className={panelInputCls()}
            />
          </PanelField>
        </div>

        <PanelField label="Practice areas (comma-separated)">
          <input
            type="text"
            value={draft.practiceAreas}
            onChange={(e) => set("practiceAreas", e.target.value)}
            placeholder="e.g. Litigation, Corporate"
            className={panelInputCls()}
          />
        </PanelField>

        <PanelField label="Notes" icon={<FileText className="h-3.5 w-3.5" />}>
          <textarea
            value={draft.notes}
            onChange={(e) => set("notes", e.target.value)}
            placeholder="Internal notes about this contact"
            rows={3}
            className={panelTextareaCls()}
          />
        </PanelField>
      </div>
    </SlidePanel>
  );
}
