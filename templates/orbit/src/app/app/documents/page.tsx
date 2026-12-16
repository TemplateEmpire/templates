import type { Metadata } from "next";
import { FileText, FolderOpen, Image, FileCode, Plus } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Avatar } from "@/components/ui/avatar";
import { TEAM } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Documents | Orbit",
  description: "Team documents, specs, and shared files.",
};

const DOCUMENTS = [
  {
    name: "Sprint 8 Planning Notes",
    type: "doc",
    icon: FileText,
    updatedBy: "m4",
    updatedAt: "2026-05-12",
    size: "12 KB",
    project: "Orbit Core",
  },
  {
    name: "API v2 Migration Guide",
    type: "doc",
    icon: FileText,
    updatedBy: "m3",
    updatedAt: "2026-05-10",
    size: "28 KB",
    project: "API v2",
  },
  {
    name: "Design System Tokens",
    type: "code",
    icon: FileCode,
    updatedBy: "m2",
    updatedAt: "2026-05-08",
    size: "4 KB",
    project: "Orbit Core",
  },
  {
    name: "Wireframes: Timeline View",
    type: "image",
    icon: Image,
    updatedBy: "m2",
    updatedAt: "2026-05-06",
    size: "2.1 MB",
    project: "Orbit Core",
  },
  {
    name: "Onboarding Flow Spec",
    type: "doc",
    icon: FileText,
    updatedBy: "m4",
    updatedAt: "2026-05-04",
    size: "18 KB",
    project: "Orbit Core",
  },
  {
    name: "Mobile App Architecture",
    type: "doc",
    icon: FileText,
    updatedBy: "m1",
    updatedAt: "2026-04-30",
    size: "32 KB",
    project: "Mobile App",
  },
  {
    name: "Infrastructure Runbook",
    type: "doc",
    icon: FileText,
    updatedBy: "m5",
    updatedAt: "2026-04-28",
    size: "45 KB",
    project: "API v2",
  },
  {
    name: "QA Test Plan: Sprint 7",
    type: "doc",
    icon: FileText,
    updatedBy: "m6",
    updatedAt: "2026-04-25",
    size: "15 KB",
    project: "Orbit Core",
  },
];

const FOLDERS = [
  { name: "Engineering", count: 24 },
  { name: "Product Specs", count: 12 },
  { name: "Design", count: 8 },
  { name: "Meeting Notes", count: 31 },
];

export default function DocumentsPage() {
  return (
    <AppShell>
      <div className="p-5 md:p-7 max-w-[1200px] mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-lg font-bold text-[var(--text-primary)]">Documents</h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">Team documents, specs, and shared files.</p>
          </div>
          <button className="flex items-center gap-1.5 rounded-lg bg-[var(--brand-accent-solid)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--brand-accent-hover)] transition-colors">
            <Plus size={14} />
            New document
          </button>
        </div>

        {/* Folders */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {FOLDERS.map((folder) => (
            <button
              key={folder.name}
              className="flex items-center gap-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 hover:border-[var(--brand-accent-solid)]/40 transition-colors text-left"
            >
              <FolderOpen size={18} className="text-[var(--brand-accent-text)] shrink-0" />
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">{folder.name}</p>
                <p className="text-[10px] text-[var(--text-tertiary)]">{folder.count} files</p>
              </div>
            </button>
          ))}
        </div>

        {/* Document list */}
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="grid grid-cols-[1fr_auto_auto_auto] gap-4 px-5 py-3 border-b border-[var(--border-default)] bg-[var(--bg-elevated)] text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wide">
            <span>Name</span>
            <span className="w-24 text-center">Project</span>
            <span className="w-20 text-right">Size</span>
            <span className="w-28 text-right">Updated</span>
          </div>
          {DOCUMENTS.map((doc) => {
            const Icon = doc.icon;
            const member = TEAM.find((m) => m.id === doc.updatedBy);
            return (
              <div
                key={doc.name}
                className="grid grid-cols-[1fr_auto_auto_auto] gap-4 px-5 py-3 border-b border-[var(--border-subtle)] last:border-b-0 hover:bg-[var(--bg-elevated)] transition-colors items-center"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon size={16} className="text-[var(--text-secondary)] shrink-0" />
                  <span className="text-xs text-[var(--text-primary)] truncate">{doc.name}</span>
                </div>
                <span className="text-[10px] text-[var(--text-tertiary)] w-24 text-center">{doc.project}</span>
                <span className="text-[10px] text-[var(--text-tertiary)] w-20 text-right">{doc.size}</span>
                <div className="flex items-center gap-2 w-28 justify-end">
                  {member && <Avatar initials={member.initials} color={member.avatarColor} size="xs" />}
                  <span className="text-[10px] text-[var(--text-tertiary)]">{doc.updatedAt}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
