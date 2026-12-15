/* DEMO_CONTENT */
/*
 * Dashboard surface: renders demo seed data imported from a sibling
 * `*-data.ts` file. The data file carries the canonical replacement
 * checklist; this page is presentation only. Developers must replace seed data,
 * plan limits, demo counts, fake usernames, fake emails, and plausible-looking
 * metrics before publishing. See DEMO_CONTENT.md for the full list.
 */

"use client";

import { useRef, useState } from "react";
import type { KeyboardEvent, RefObject } from "react";
import { Server, Puzzle, ExternalLink, Search as SearchIcon } from "lucide-react";
import {
  type TabId,
  type McpServer,
  type AgentSkill,
  INITIAL_SERVERS,
  INITIAL_SKILLS,
  TABS,
  SKILL_CATEGORIES,
} from "@/components/dashboard/agents-data";
import { AddServerForm } from "@/components/dashboard/AddServerForm";
import { AgentServerCard } from "@/components/dashboard/AgentServerCard";
import { AgentSkillCard } from "@/components/dashboard/AgentSkillCard";
import { AddSkillForm, AddSkillButton } from "@/components/dashboard/AddSkillForm";
import { AIDisclosure } from "@/components/ui/ai-disclosure";

export default function AgentsPage() {
  const [tab, setTab] = useState<TabId>("servers");
  const [servers, setServers] = useState(INITIAL_SERVERS);
  const [skills, setSkills] = useState(INITIAL_SKILLS);
  const [showAddSkill, setShowAddSkill] = useState(false);
  const [skillFilter, setSkillFilter] = useState("All");
  const [skillSearch, setSkillSearch] = useState("");
  const addSkillTriggerRef = useRef<HTMLButtonElement>(null);

  const connectedCount = servers.filter((s) => s.status === "connected").length;
  const totalTools = servers.filter((s) => s.enabled).reduce((acc, s) => acc + s.tools, 0);
  const enabledSkills = skills.filter((s) => s.enabled).length;
  const filteredSkills = getFilteredSkills(skills, skillFilter, skillSearch);

  const handleAddServer = (server: McpServer) => {
    setServers((prev) => [...prev, server]);
  };

  const toggleServer = (id: string) => {
    setServers((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, enabled: !s.enabled, status: s.enabled ? "disconnected" : "connected", lastPing: s.enabled ? "-" : "Just now" }
          : s,
      ),
    );
  };

  const removeServer = (id: string) => {
    setServers((prev) => prev.filter((s) => s.id !== id));
  };

  const toggleSkill = (id: string) => {
    setSkills((prev) => prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)));
  };

  return (
    <div className="space-y-6">
      <AgentsHeader connectedCount={connectedCount} enabledSkills={enabledSkills} totalTools={totalTools} />
      <AgentsTabs tab={tab} onTabChange={setTab} />

      {tab === "servers" && (
        <ServersPanel
          onAddServer={handleAddServer}
          onRemoveServer={removeServer}
          onToggleServer={toggleServer}
          servers={servers}
        />
      )}

      {tab === "skills" && (
        <SkillsPanel
          filteredSkills={filteredSkills}
          onClearFilters={() => {
            setSkillFilter("All");
            setSkillSearch("");
          }}
          onFilterChange={setSkillFilter}
          onSearchChange={setSkillSearch}
          onToggleSkill={toggleSkill}
          setShowAddSkill={setShowAddSkill}
          showAddSkill={showAddSkill}
          skillFilter={skillFilter}
          skillSearch={skillSearch}
          triggerRef={addSkillTriggerRef}
        />
      )}
    </div>
  );
}

function AgentsHeader({
  connectedCount,
  enabledSkills,
  totalTools,
}: {
  connectedCount: number;
  enabledSkills: number;
  totalTools: number;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold text-(--text-primary)">Agents &amp; Tools</h1>
        <p className="text-sm text-(--text-tertiary)">Configure MCP servers and manage agent skills.</p>
        <p className="mt-1 text-xs font-medium text-(--brand-accent-text)">
          Agent actions and outputs may be AI-generated; review before relying on them.
        </p>
        <div className="mt-3">
          <AIDisclosure variant="notice" />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 rounded-xl border border-(--glass-10) bg-(--bg-surface) px-3 py-1.5 text-xs">
          <Server className="h-3 w-3 text-severity-success" />
          <span className="text-(--text-secondary)">{connectedCount} connected</span>
          <span className="text-(--text-tertiary)">-</span>
          <span className="text-(--text-secondary)">{totalTools} tools</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-xl border border-(--glass-10) bg-(--bg-surface) px-3 py-1.5 text-xs">
          <Puzzle className="h-3 w-3 text-(--brand-accent-text)" />
          <span className="text-(--text-secondary)">{enabledSkills} active skills</span>
        </div>
      </div>
    </div>
  );
}

function AgentsTabs({ tab, onTabChange }: { tab: TabId; onTabChange: (tab: TabId) => void }) {
  const focusTab = (nextTab: TabId) => {
    onTabChange(nextTab);
    window.requestAnimationFrame(() => {
      document.getElementById(`agents-tab-${nextTab}`)?.focus();
    });
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const lastIndex = TABS.length - 1;
    const nextIndex = event.key === "Home"
      ? 0
      : event.key === "End"
        ? lastIndex
        : event.key === "ArrowRight"
          ? (index + 1) % TABS.length
          : (index - 1 + TABS.length) % TABS.length;
    focusTab(TABS[nextIndex]!.id);
  };

  return (
    <div className="flex items-center gap-1 rounded-xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-1" role="tablist" aria-label="Agent sections">
      {TABS.map((t, index) => (
        <button
          key={t.id}
          id={`agents-tab-${t.id}`}
          type="button"
          role="tab"
          tabIndex={tab === t.id ? 0 : -1}
          aria-selected={tab === t.id}
          aria-controls={`agents-panel-${t.id}`}
          onClick={() => onTabChange(t.id)}
          onKeyDown={(event) => handleTabKeyDown(event, index)}
          className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors ${
            tab === t.id
              ? "bg-(--brand-accent)/10 text-(--brand-accent-text)"
              : "text-(--text-tertiary) hover:text-(--text-secondary)"
          }`}
        >
          <t.icon className="h-4 w-4" />
          {t.label}
          <span className={`rounded-full px-1.5 py-0.5 text-xs font-bold ${
            tab === t.id ? "bg-(--brand-accent)/20 text-(--brand-accent-text)" : "text-(--text-tertiary)"
          }`}>
            {t.count}
          </span>
        </button>
      ))}
    </div>
  );
}

type ServersPanelProps = {
  onAddServer: (server: McpServer) => void;
  onRemoveServer: (id: string) => void;
  onToggleServer: (id: string) => void;
  servers: McpServer[];
};

function ServersPanel({ onAddServer, onRemoveServer, onToggleServer, servers }: ServersPanelProps) {
  return (
    <div id="agents-panel-servers" role="tabpanel" aria-labelledby="agents-tab-servers" className="space-y-4">
      <AddServerForm onAdd={onAddServer} />
      <div className="space-y-3">
        {servers.map((server) => (
          <AgentServerCard key={server.id} server={server} onToggle={onToggleServer} onRemove={onRemoveServer} />
        ))}
      </div>
      <div className="flex items-start gap-3 rounded-2xl border border-severity-info/20 bg-severity-info/5 p-4">
        <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-severity-info" />
        <div>
          <p className="text-sm font-medium text-severity-info">What are MCP Servers?</p>
          <p className="text-xs text-(--text-secondary)">
            Model Context Protocol (MCP) servers extend your AI assistant with tools: file access, database queries, API calls, and more.
            Add servers via stdio commands or HTTP endpoints.
          </p>
        </div>
      </div>
    </div>
  );
}

type SkillsPanelProps = {
  filteredSkills: AgentSkill[];
  onClearFilters: () => void;
  onFilterChange: (filter: string) => void;
  onSearchChange: (search: string) => void;
  onToggleSkill: (id: string) => void;
  setShowAddSkill: (show: boolean) => void;
  showAddSkill: boolean;
  skillFilter: string;
  skillSearch: string;
  triggerRef: RefObject<HTMLButtonElement | null>;
};

function SkillsPanel({
  filteredSkills,
  onClearFilters,
  onFilterChange,
  onSearchChange,
  onToggleSkill,
  setShowAddSkill,
  showAddSkill,
  skillFilter,
  skillSearch,
  triggerRef,
}: SkillsPanelProps) {
  const closeSkillForm = () => {
    setShowAddSkill(false);
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  };

  return (
    <div id="agents-panel-skills" role="tabpanel" aria-labelledby="agents-tab-skills" className="space-y-4">
      <SkillFilters
        onFilterChange={onFilterChange}
        onSearchChange={onSearchChange}
        skillFilter={skillFilter}
        skillSearch={skillSearch}
      />

      {showAddSkill ? (
        <AddSkillForm onClose={closeSkillForm} />
      ) : (
        <AddSkillButton ref={triggerRef} onClick={() => setShowAddSkill(true)} />
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {filteredSkills.map((skill) => (
          <AgentSkillCard key={skill.id} skill={skill} onToggle={onToggleSkill} />
        ))}
      </div>

      {filteredSkills.length === 0 && <EmptySkillsState onClearFilters={onClearFilters} />}

      <div className="flex items-start gap-3 rounded-2xl border border-[var(--model-violet)]/20 bg-[var(--model-violet)]/5 p-4">
        <Puzzle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--model-violet)]" />
        <div>
          <p className="text-sm font-medium text-[var(--model-violet)]">How Skills Work</p>
          <p className="text-xs text-(--text-tertiary)">
            Skills give your AI agent specialized capabilities: from code reviews to security audits.
            Each skill activates when its trigger keywords match your request, providing domain-specific knowledge and workflows.
          </p>
        </div>
      </div>
    </div>
  );
}

function SkillFilters({
  onFilterChange,
  onSearchChange,
  skillFilter,
  skillSearch,
}: {
  onFilterChange: (filter: string) => void;
  onSearchChange: (search: string) => void;
  skillFilter: string;
  skillSearch: string;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <SearchIcon className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-(--text-tertiary)" aria-hidden="true" />
        <input
          type="text"
          aria-label="Search skills"
          value={skillSearch}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search skills..."
          className="min-h-11 w-full rounded-xl border border-(--glass-10) bg-(--bg-surface) pl-9 pr-4 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent)"
        />
      </div>
      <div className="flex flex-wrap gap-1 rounded-xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-0.5">
        {SKILL_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={skillFilter === c}
            onClick={() => onFilterChange(c)}
            className={`min-h-11 rounded-lg px-3 text-xs font-medium transition-colors ${
              skillFilter === c
                ? "bg-(--brand-accent)/10 text-(--brand-accent-text)"
                : "text-(--text-tertiary) hover:text-(--text-secondary)"
            }`}
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}

function EmptySkillsState({ onClearFilters }: { onClearFilters: () => void }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-(--glass-10) py-12 text-center">
      <Puzzle className="h-8 w-8 text-(--text-tertiary)" />
      <p className="text-sm text-(--text-tertiary)">No skills match your filter</p>
      <button
        type="button"
        onClick={onClearFilters}
        className="inline-flex min-h-11 items-center px-3 text-xs text-(--brand-accent-text) hover:underline"
      >
        Clear filters
      </button>
    </div>
  );
}

function getFilteredSkills(skills: AgentSkill[], skillFilter: string, skillSearch: string) {
  return skills.filter((s) => {
    const normalizedSearch = skillSearch.toLowerCase();
    const matchCategory = skillFilter === "All" || s.category === skillFilter;
    const matchSearch = !normalizedSearch ||
      s.name.toLowerCase().includes(normalizedSearch) ||
      s.description.toLowerCase().includes(normalizedSearch);
    return matchCategory && matchSearch;
  });
}
