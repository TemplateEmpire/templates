"use client";

import { X, FileText } from "lucide-react";
import type { Attachment } from "./chat-types";
import type { Dispatch, SetStateAction } from "react";

interface ChatAttachmentChipsProps {
  attachments: Attachment[];
  setAttachments: Dispatch<SetStateAction<Attachment[]>>;
}

export function ChatAttachmentChips({ attachments, setAttachments }: ChatAttachmentChipsProps) {
  if (attachments.length === 0) return null;

  return (
    <div className="mb-2 flex flex-wrap gap-2">
      {attachments.map((att) => (
        <div key={att.id} className="group/att flex items-center gap-2 rounded-xl border border-(--glass-10) bg-(--bg-surface) px-2.5 py-1.5">
          {att.type === "image" && att.preview ? (
            <div className="overflow-hidden rounded-md">
              {/* eslint-disable-next-line @next/next/no-img-element -- blob URL from FileReader.readAsDataURL(); next/image does not support blob: URLs */}
              <img src={att.preview} alt={att.name} className="h-8 w-8 object-cover" />
            </div>
          ) : (
            <FileText className="h-4 w-4 text-(--text-tertiary)" />
          )}
          <div className="flex flex-col">
            <span className="max-w-[120px] truncate text-xs text-(--text-primary)">{att.name}</span>
            <span className="text-xs text-(--text-tertiary)">{att.size}</span>
          </div>
          <button
            type="button"
            onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== att.id))}
            className="ml-1 flex min-h-11 min-w-11 items-center justify-center rounded-full text-(--text-tertiary) opacity-0 transition-opacity hover:bg-(--glass-10) hover:text-(--text-primary) focus-visible:opacity-100 group-hover/att:opacity-100 group-focus-within/att:opacity-100"
            aria-label={`Remove ${att.name}`}
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      ))}
    </div>
  );
}
