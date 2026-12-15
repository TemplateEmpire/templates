"use client";

import { type AgentSkill } from "@/components/dashboard/agents-data";

interface AgentSkillCardProps {
  skill: AgentSkill;
  onToggle: (id: string) => void;
}

export function AgentSkillCard({ skill, onToggle }: AgentSkillCardProps) {
  return (
    <div
      className={`group rounded-2xl border bg-(--bg-surface) p-5 transition-all hover:shadow-lg hover:shadow-black/10 ${
        skill.enabled ? "border-(--glass-5) hover:border-(--glass-10)" : "border-(--glass-5) opacity-60 hover:opacity-100"
      }`}
    >
      <div className="mb-3 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${skill.color}`}>
            <skill.icon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-(--text-primary)">{skill.name}</h2>
            <div className="flex items-center gap-2">
              <span className="text-xs text-(--text-tertiary)">{skill.category}</span>
              <span className="text-xs text-(--text-tertiary)">·</span>
              <span className="text-xs text-(--text-tertiary)">{skill.author}</span>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onToggle(skill.id)}
          className="relative flex min-h-11 min-w-11 items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
          role="switch"
          aria-checked={skill.enabled}
          aria-label={`Toggle ${skill.name}`}
        >
          <span className={`relative h-6 w-11 rounded-full transition-colors ${skill.enabled ? "bg-(--brand-accent)" : "bg-(--glass-10)"}`} aria-hidden="true">
            <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-(--toggle-knob) transition-transform ${skill.enabled ? "translate-x-5" : ""}`} />
          </span>
        </button>
      </div>
      <p className="mb-3 text-xs leading-relaxed text-(--text-tertiary)">{skill.description}</p>
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-(--text-secondary)">Triggers:</span>
        <div className="flex flex-wrap gap-1">
          {skill.trigger.split(", ").map((t) => (
            <span key={t} className="rounded-md bg-(--glass-5) px-1.5 py-0.5 font-mono text-xs text-(--text-tertiary)">
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
