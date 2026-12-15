/* DEMO_CONTENT */
/*
 * MCP server form copy is illustrative. Replace placeholder server names,
 * transports, and command/URL examples with integrations your product
 * actually supports before publishing.
 */
"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, ChevronDown } from "lucide-react";
import { type McpServer, TRANSPORT_OPTIONS } from "@/components/dashboard/agents-data";

interface AddServerFormProps {
  onAdd: (server: McpServer) => void;
}

export function AddServerForm({ onAdd }: AddServerFormProps) {
  const [showForm, setShowForm] = useState(false);
  const [newServer, setNewServer] = useState({ name: "", url: "", transport: "stdio" as McpServer["transport"] });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (showForm) {
      nameInputRef.current?.focus();
    }
  }, [showForm]);

  const closeForm = () => {
    setShowForm(false);
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  };

  const handleAdd = () => {
    if (!newServer.name.trim() || !newServer.url.trim()) return;
    const server: McpServer = {
      id: Date.now().toString(),
      name: newServer.name.trim(),
      url: newServer.url.trim(),
      transport: newServer.transport,
      status: "disconnected",
      tools: 0,
      lastPing: "-",
      enabled: false,
    };
    onAdd(server);
    setNewServer({ name: "", url: "", transport: "stdio" });
    closeForm();
  };

  if (!showForm) {
    return (
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setShowForm(true)}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-(--glass-10) bg-(--bg-surface) py-4 text-sm text-(--text-secondary) transition-colors hover:border-(--glass-20) hover:text-(--text-primary)"
      >
        <Plus className="h-4 w-4" />
        Add MCP Server
      </button>
    );
  }

  return (
    <div className="rounded-2xl border border-(--brand-accent)/30 bg-(--bg-surface) p-6">
      <h2 className="mb-4 font-semibold text-(--text-primary)">Add MCP Server</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="srv-name" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Server Name</label>
          <input
            ref={nameInputRef}
            id="srv-name"
            type="text"
            value={newServer.name}
            onChange={(e) => setNewServer((p) => ({ ...p, name: e.target.value }))}
            placeholder="e.g. Repository MCP"
            className="w-full rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent)"
          />
        </div>
        <div className="relative">
          <label htmlFor="srv-transport" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Transport</label>
          <select
            id="srv-transport"
            value={newServer.transport}
            onChange={(event) => setNewServer((p) => ({ ...p, transport: event.target.value as McpServer["transport"] }))}
            className="w-full appearance-none rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-4 py-2.5 font-mono text-sm text-(--text-primary) hover:border-(--glass-20) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent)"
          >
            {TRANSPORT_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <ChevronDown className="pointer-events-none absolute bottom-3.5 right-3 h-3.5 w-3.5 text-(--text-tertiary)" aria-hidden="true" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="srv-url" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">
            {newServer.transport === "stdio" ? "Command" : "URL"}
          </label>
          <input
            id="srv-url"
            type="text"
            value={newServer.url}
            onChange={(e) => setNewServer((p) => ({ ...p, url: e.target.value }))}
            placeholder={newServer.transport === "stdio" ? "npx @modelcontextprotocol/server-..." : "https://..."}
            className="w-full rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-4 py-2.5 font-mono text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent)"
          />
        </div>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          onClick={closeForm}
          className="rounded-xl border border-(--glass-10) px-4 py-2 text-sm text-(--text-secondary) transition-colors hover:border-(--glass-20)"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleAdd}
          disabled={!newServer.name.trim() || !newServer.url.trim()}
          className="rounded-xl bg-(--brand-accent) px-4 py-2 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover) disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Add Server
        </button>
      </div>
    </div>
  );
}
