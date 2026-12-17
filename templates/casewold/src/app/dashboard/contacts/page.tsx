/* DEMO_CONTENT
 * Casewold — Contacts directory.
 * Click any card to view / edit. "Add contact" creates one.
 */
"use client";

import { useState } from "react";
import { Plus, Search, User, Building2, Scale, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ContactPanel } from "@/components/dashboard/ContactPanel";
import { CONTACTS } from "@/lib/dashboard-data";
import type { Contact } from "@/lib/dashboard-data";

const TYPE_ICONS: Record<Contact["type"], typeof User> = {
  Client: User,
  Counsel: Scale,
  Expert: GraduationCap,
  Court: Building2,
};

const TYPE_COLORS: Record<Contact["type"], string> = {
  Client: "border-(--brand-accent)/20 bg-(--brand-accent)/8 text-(--brand-accent-text)",
  Counsel: "[border-color:color-mix(in_srgb,var(--severity-info)_25%,transparent)] [background:color-mix(in_srgb,var(--severity-info)_10%,transparent)] text-[var(--severity-info)]",
  Expert: "[border-color:color-mix(in_srgb,var(--severity-success)_25%,transparent)] [background:color-mix(in_srgb,var(--severity-success)_10%,transparent)] text-[var(--severity-success)]",
  Court: "[border-color:color-mix(in_srgb,var(--severity-warning)_25%,transparent)] [background:color-mix(in_srgb,var(--severity-warning)_10%,transparent)] text-[var(--severity-warning)]",
};

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>(CONTACTS);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<Contact["type"] | "All">("All");
  const [panelOpen, setPanelOpen] = useState(false);
  const [selected, setSelected] = useState<Contact | null>(null);

  const filtered = contacts.filter((c) => {
    const matchSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.company.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "All" || c.type === typeFilter;
    return matchSearch && matchType;
  });

  function openCreate() { setSelected(null); setPanelOpen(true); }
  function openEdit(c: Contact) { setSelected(c); setPanelOpen(true); }
  function handleSave(updated: Contact) {
    setContacts((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  }
  function handleCreate(created: Contact) {
    setContacts((prev) => [created, ...prev]);
  }

  return (
    <>
      <div className="flex flex-col gap-6">
        {/* Header */}
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Practice</p>
            <h1 className="text-2xl font-semibold tracking-tight">Contacts</h1>
            <p className="text-sm text-muted-foreground">{contacts.length} contacts</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" aria-hidden="true" />
              <input
                type="search"
                placeholder="Search contacts…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 w-full sm:w-48 rounded-lg border border-(--border-subtle) bg-(--bg-elevated) pl-9 pr-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)"
                aria-label="Search contacts"
              />
            </div>
            <Button size="sm" onClick={openCreate}>
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Add contact
            </Button>
          </div>
        </header>

        {/* Type filter */}
        <div className="flex gap-1.5 flex-wrap">
          {(["All", "Client", "Counsel", "Expert", "Court"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              aria-pressed={typeFilter === t}
              className={`rounded-full border px-3 py-1 min-h-8 text-xs font-medium transition-colors ${
                typeFilter === t
                  ? "border-(--brand-accent)/40 bg-(--brand-accent)/12 text-(--brand-accent-text)"
                  : "border-tint/10 text-muted-foreground hover:border-tint/20"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Contact cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => {
            const Icon = TYPE_ICONS[c.type];
            const initials = c.name
              .split(" ")
              .map((n) => n[0])
              .slice(0, 2)
              .join("");
            return (
              <button
                type="button"
                key={c.id}
                onClick={() => openEdit(c)}
                className="group cursor-pointer rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-5 text-left transition-all duration-200 hover:border-(--brand-accent)/25 hover:shadow-[0_0_16px_var(--brand-glow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)"
              >
                <div className="flex items-start gap-3 mb-4">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                    style={{ background: "color-mix(in oklch, var(--brand-accent) 15%, transparent)", color: "var(--brand-accent-text)", border: "1px solid color-mix(in oklch, var(--brand-accent) 25%, transparent)" }}
                    aria-hidden="true"
                  >
                    {initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-(--text-primary) text-sm">{c.name}</p>
                    {c.company !== "Self" && (
                      <p className="text-xs text-muted-foreground truncate">{c.company}</p>
                    )}
                  </div>
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${TYPE_COLORS[c.type]}`}>
                    {c.type}
                  </span>
                </div>

                <div className="flex flex-col gap-1.5 mb-4 text-xs text-muted-foreground">
                  <span className="truncate">{c.email}</span>
                  <span>{c.phone}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex gap-1 flex-wrap">
                    {c.practiceAreas.map((area) => (
                      <span key={area} className="rounded-full border border-tint/10 bg-tint/5 px-2 py-0.5 text-[10px] text-muted-foreground">
                        {area}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 text-xs text-muted-foreground">
                    <Icon className="h-3 w-3" aria-hidden="true" />
                    <span>{c.matterCount} {c.matterCount === 1 ? "matter" : "matters"}</span>
                  </div>
                </div>

                {c.notes && (
                  <p className="mt-3 border-t border-(--border-subtle) pt-3 text-[11px] text-muted-foreground leading-snug italic">
                    {c.notes}
                  </p>
                )}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="rounded-xl border border-dashed border-tint/10 py-16 text-center">
            <p className="text-sm text-muted-foreground">No contacts match your search.</p>
          </div>
        )}
      </div>

      <ContactPanel
        key={panelOpen ? (selected?.id ?? "create") : "closed"}
        contact={selected}
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        onSave={handleSave}
        onCreate={handleCreate}
      />
    </>
  );
}
