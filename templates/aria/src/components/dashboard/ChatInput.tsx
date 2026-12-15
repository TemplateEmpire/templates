"use client";

import { useState, useRef, useEffect, useCallback, type Dispatch, type SetStateAction } from "react";
import { Paperclip, Mic, StopCircle, Send, Upload } from "lucide-react";
import type { Attachment, SlashCommand } from "./chat-types";
import { SLASH_COMMANDS, formatFileSize } from "./chat-types";
import { ChatSlashMenu } from "./ChatSlashMenu";
import { ChatAttachmentChips } from "./ChatAttachmentChips";
import { SITE_CONFIG } from "@/lib/site-config";

interface ChatInputProps {
  input: string;
  onInputChange: (val: string) => void;
  onSend: () => void;
  isTyping: boolean;
  attachments: Attachment[];
  setAttachments: Dispatch<SetStateAction<Attachment[]>>;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
}

export function ChatInput({ input, onInputChange, onSend, isTyping, attachments, setAttachments, inputRef }: ChatInputProps) {
  const [slashOpen, setSlashOpen] = useState(false);
  const [slashFilter, setSlashFilter] = useState("");
  const [slashIndex, setSlashIndex] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const slashRef = useRef<HTMLDivElement>(null);
  const dragCounter = useRef(0);
  const activeReadersRef = useRef<Set<FileReader>>(new Set());
  const mountedRef = useRef(true);

  const filteredSlash = SLASH_COMMANDS.filter((cmd) => cmd.command.includes(slashFilter.toLowerCase()) || cmd.label.toLowerCase().includes(slashFilter.toLowerCase()));
  const groupedSlash = filteredSlash.reduce<Record<string, SlashCommand[]>>((acc, cmd) => { (acc[cmd.category] ??= []).push(cmd); return acc; }, {});
  const slashMenuOpen = slashOpen && filteredSlash.length > 0;
  const activeSlashOptionId = slashMenuOpen && filteredSlash[slashIndex]
    ? `chat-slash-option-${filteredSlash[slashIndex].command.slice(1)}`
    : undefined;
  const canSend = input.trim().length > 0 || attachments.length > 0;

  useEffect(() => {
    const activeReaders = activeReadersRef.current;
    return () => {
      mountedRef.current = false;
      activeReaders.forEach((reader) => {
        if (reader.readyState === FileReader.LOADING) reader.abort();
      });
      activeReaders.clear();
    };
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (slashOpen && slashRef.current && !slashRef.current.contains(e.target as Node)) setSlashOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [slashOpen]);

  const processFiles = useCallback((files: FileList | File[]) => {
    for (const file of Array.from(files)) {
      const isImage = file.type.startsWith("image/");
      const att: Attachment = { id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name: file.name, type: isImage ? "image" : "file", size: formatFileSize(file.size) };
      if (isImage) {
        const reader = new FileReader();
        activeReadersRef.current.add(reader);
        reader.onload = (ev) => {
          if (!mountedRef.current) return;
          setAttachments((prev) => [...prev, { ...att, preview: ev.target?.result as string }]);
        };
        reader.onloadend = () => activeReadersRef.current.delete(reader);
        reader.readAsDataURL(file);
      }
      else { setAttachments((prev) => [...prev, att]); }
    }
  }, [setAttachments]);

  const selectSlashCommand = (cmd: SlashCommand) => {
    const idx = input.lastIndexOf("/");
    onInputChange(`${idx >= 0 ? input.slice(0, idx) : input}${cmd.command} `);
    setSlashOpen(false); setSlashFilter(""); setSlashIndex(0); inputRef.current?.focus();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const el = e.target; el.style.height = "auto"; el.style.height = `${el.scrollHeight}px`;
    const val = el.value; onInputChange(val);
    const text = val.slice(0, el.selectionStart); const last = text.lastIndexOf("/");
    if (last >= 0 && (last === 0 || text[last - 1] === " ") && !text.slice(last).includes(" ")) { setSlashFilter(text.slice(last)); setSlashOpen(true); setSlashIndex(0); return; }
    setSlashOpen(false); setSlashFilter("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (slashMenuOpen) {
      if (e.key === "ArrowDown") { e.preventDefault(); setSlashIndex((p) => (p + 1) % filteredSlash.length); return; }
      if (e.key === "ArrowUp") { e.preventDefault(); setSlashIndex((p) => (p - 1 + filteredSlash.length) % filteredSlash.length); return; }
      if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); const cmd = filteredSlash[slashIndex]; if (cmd) selectSlashCommand(cmd); return; }
      if (e.key === "Escape") { setSlashOpen(false); return; }
    } else if (slashOpen && e.key === "Escape") {
      setSlashOpen(false);
      return;
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSend && !isTyping) onSend();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const imgs: File[] = []; for (const item of e.clipboardData.items) { if (item.type.startsWith("image/")) { const f = item.getAsFile(); if (f) imgs.push(f); } }
    if (imgs.length > 0) { e.preventDefault(); processFiles(imgs); }
  };

  const onDragEnter = (e: React.DragEvent) => { e.preventDefault(); dragCounter.current++; if (e.dataTransfer.types.includes("Files")) setIsDragOver(true); };
  const onDragLeave = (e: React.DragEvent) => { e.preventDefault(); dragCounter.current--; if (dragCounter.current === 0) setIsDragOver(false); };
  const onDrop = (e: React.DragEvent) => { e.preventDefault(); dragCounter.current = 0; setIsDragOver(false); if (e.dataTransfer.files.length > 0) processFiles(e.dataTransfer.files); };

  return (
    <div className="relative border-t border-(--glass-5) px-4 pt-4" onDragEnter={onDragEnter} onDragLeave={onDragLeave} onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
      {isDragOver && (
        <div className="absolute inset-0 z-30 flex items-center justify-center rounded-2xl border-2 border-dashed border-(--brand-accent) bg-(--brand-accent)/10 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-2"><Upload className="h-8 w-8 text-(--brand-accent-text)" /><p className="text-sm font-medium text-(--brand-accent-text)">Drop files or images here</p></div>
        </div>
      )}
      <div className="mx-auto max-w-3xl">
        <ChatAttachmentChips attachments={attachments} setAttachments={setAttachments} />
        <div className="relative">
          {slashMenuOpen && <ChatSlashMenu ref={slashRef} groupedSlash={groupedSlash} filteredSlash={filteredSlash} slashIndex={slashIndex} onSelect={selectSlashCommand} />}
          <div className="relative min-h-14 rounded-2xl border border-(--glass-10) bg-(--bg-surface) transition-all focus-within:border-(--brand-accent)/50 focus-within:shadow-[0_0_0_3px_var(--brand-glow)]">
            <button type="button" onClick={() => fileInputRef.current?.click()} className="absolute left-1.5 top-1/2 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-xl text-(--text-tertiary) transition-colors hover:bg-(--glass-5) hover:text-(--text-primary)" aria-label="Attach file"><Paperclip className="h-4 w-4" /></button>
            <textarea ref={inputRef} value={input} onChange={handleInputChange} onKeyDown={handleKeyDown} onPaste={handlePaste} placeholder={`Message ${SITE_CONFIG.name}\u2026`} rows={1} aria-label={`Message ${SITE_CONFIG.name}`} aria-describedby="chat-slash-status" aria-controls={slashMenuOpen ? "chat-slash-menu" : undefined} aria-activedescendant={activeSlashOptionId} aria-autocomplete={slashMenuOpen ? "list" : undefined} className="min-h-14 w-full resize-none bg-transparent py-4 pl-12 pr-28 text-sm leading-6 text-(--text-primary) placeholder:text-(--text-tertiary) focus:outline-none focus-visible:outline-none overflow-y-auto" style={{ maxHeight: "160px" }} />
            <span id="chat-slash-status" className="sr-only" role="status" aria-live="polite">
              {slashMenuOpen ? `${filteredSlash.length} slash commands available. Use arrow keys to choose a command, Enter or Tab to insert, or Escape to dismiss.` : ""}
            </span>
            <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
              <button type="button" className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-(--text-tertiary) transition-colors hover:bg-(--glass-5) hover:text-(--text-primary)" aria-label="Voice input"><Mic className="h-4 w-4" /></button>
              <button type="button" onClick={onSend} disabled={!canSend || isTyping} className="flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-(--brand-accent) text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover) disabled:opacity-40 disabled:cursor-not-allowed" aria-label="Send message">{isTyping ? <StopCircle className="h-4 w-4" /> : <Send className="h-4 w-4" />}</button>
            </div>
          </div>
        </div>
        <input ref={fileInputRef} type="file" multiple className="hidden" onChange={(e) => { if (e.target.files) { processFiles(e.target.files); e.target.value = ""; } }} />
        <div className="mt-2 flex items-center justify-between text-xs text-(--text-tertiary)">
          <p>AI can make mistakes. Verify important information. Type <kbd className="rounded bg-(--glass-10) px-1 py-0.5 text-xs">/</kbd> for commands.</p>
          {input.trim().length > 0 && (
            <span className="tabular-nums">~{Math.ceil(input.length / 4)} tokens</span>
          )}
        </div>
      </div>
    </div>
  );
}
