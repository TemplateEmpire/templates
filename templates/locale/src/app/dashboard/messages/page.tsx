/* DEMO_CONTENT
 * Unified guest inbox — thread list left, detail + reply composer right.
 */
"use client";

import { useMemo, useState } from "react";
import { Send, Search, Filter } from "lucide-react";
import { MessageThreadRow } from "@/components/dashboard/MessageThreadRow";
import {
  MESSAGES,
  findGuest,
  findProperty,
  type Message,
  type ChannelId,
} from "@/lib/locale-mock-data";

const CHANNEL_LABEL: Record<ChannelId, string> = {
  airbnb: "Airbnb",
  booking: "Booking.com",
  vrbo: "VRBO",
  expedia: "Expedia",
  direct: "Direct",
};

const TEMPLATE_CHIPS = [
  "Pre-arrival",
  "Wifi password",
  "Door code",
  "Check-in tips",
  "Late checkout",
  "Post-stay thanks",
];

/* Group messages by thread, take the most recent per thread, sort newest first. */
function dedupeByThread(messages: Message[]): Message[] {
  const byThread = new Map<string, Message>();
  for (const m of messages) {
    const existing = byThread.get(m.threadId);
    if (!existing || m.timestamp > existing.timestamp) byThread.set(m.threadId, m);
  }
  return Array.from(byThread.values()).sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

export default function MessagesPage() {
  const allThreads = useMemo(() => dedupeByThread(MESSAGES), []);
  const [query, setQuery] = useState("");
  const [activeThread, setActiveThread] = useState<string | undefined>(allThreads[0]?.threadId);
  const [reply, setReply] = useState("");
  const trimmed = query.trim().toLowerCase();

  const filteredThreads = useMemo(() => {
    if (!trimmed) return allThreads;
    return allThreads.filter((m) => {
      const guest = findGuest(m.guestId);
      const property = findProperty(m.propertyId);
      const fullName = guest ? `${guest.firstName} ${guest.lastName}`.toLowerCase() : "";
      return (
        fullName.includes(trimmed) ||
        property?.name.toLowerCase().includes(trimmed) ||
        m.snippet.toLowerCase().includes(trimmed)
      );
    });
  }, [allThreads, trimmed]);

  const activeMessage = useMemo(
    () => MESSAGES.filter((m) => m.threadId === activeThread).sort((a, b) => a.timestamp.localeCompare(b.timestamp)),
    [activeThread],
  );
  const activeMeta = activeMessage[0];
  const activeGuest = activeMeta ? findGuest(activeMeta.guestId) : undefined;
  const activeProperty = activeMeta ? findProperty(activeMeta.propertyId) : undefined;
  const activeChannel = activeMeta ? CHANNEL_LABEL[activeMeta.channel] : "";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReply("");
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      {/* Header */}
      <header>
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
          Service
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] md:text-3xl">
          Messages
        </h1>
        <p className="mt-1 text-sm text-[var(--text-tertiary)]">
          {allThreads.length} threads · {MESSAGES.filter((m) => !m.isRead && m.fromGuest).length} unread
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        {/* Thread list */}
        <section aria-label="Thread list" className="flex flex-col gap-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <label htmlFor="message-search" className="sr-only">
                Search threads
              </label>
              <Search
                className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-tertiary)]"
                aria-hidden="true"
              />
              <input
                id="message-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search threads…"
                className="w-full rounded-xl border border-white/10 bg-[var(--bg-elevated)] py-2.5 pl-9 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]"
              />
            </div>
            <button
              type="button"
              aria-label="Filter threads"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 text-[var(--text-secondary)] transition-colors hover:border-white/20"
            >
              <Filter className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex max-h-[640px] flex-col gap-2 overflow-y-auto pr-1">
            {filteredThreads.length === 0 ? (
              <p className="rounded-xl border border-dashed border-white/10 bg-[var(--bg-surface)] p-6 text-center text-xs text-[var(--text-tertiary)]">
                No threads match this search.
              </p>
            ) : (
              filteredThreads.map((m) => {
                const guest = findGuest(m.guestId);
                const property = findProperty(m.propertyId);
                const guestName = guest ? `${guest.firstName} ${guest.lastName}` : "Guest";
                return (
                  <MessageThreadRow
                    key={m.threadId}
                    message={m}
                    guestName={guestName}
                    guestInitials={guest?.initials ?? "??"}
                    propertyName={property?.name ?? m.propertyId}
                    isActive={activeThread === m.threadId}
                    onClick={() => setActiveThread(m.threadId)}
                  />
                );
              })
            )}
          </div>
        </section>

        {/* Conversation panel */}
        <section
          aria-label="Conversation"
          className="flex min-h-[640px] flex-col rounded-2xl border border-white/8 bg-[var(--bg-surface)]"
        >
          {!activeMeta ? (
            <div className="flex flex-1 items-center justify-center p-12">
              <p className="text-sm text-[var(--text-tertiary)]">
                Select a thread to read the conversation.
              </p>
            </div>
          ) : (
            <>
              {/* Conversation header */}
              <div className="flex items-center justify-between gap-3 border-b border-white/8 px-5 py-3">
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {activeGuest ? `${activeGuest.firstName} ${activeGuest.lastName}` : "Guest"}
                  </p>
                  <p className="text-[11px] text-[var(--text-tertiary)]">
                    {activeProperty?.name ?? ""} · via {activeChannel}
                  </p>
                </div>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold"
                  style={{
                    color: "var(--severity-info)",
                    background: "color-mix(in srgb, var(--severity-info) 12%, transparent)",
                    borderColor: "color-mix(in srgb, var(--severity-info) 25%, transparent)",
                  }}
                >
                  Active
                </span>
              </div>

              {/* Conversation messages */}
              <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-5">
                {activeMessage.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.fromGuest ? "justify-start" : "justify-end"}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        m.fromGuest
                          ? "bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                          : "bg-[var(--brand-accent)]/15 text-[var(--text-primary)] border border-[var(--brand-accent)]/30"
                      }`}
                    >
                      {m.fullText}
                      <time
                        className="mt-1 block text-[10px] text-[var(--text-tertiary)]"
                        dateTime={m.timestamp}
                      >
                        {new Date(m.timestamp).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          timeZone: "UTC",
                        })}
                      </time>
                    </div>
                  </div>
                ))}
              </div>

              {/* Reply composer */}
              <form onSubmit={handleSubmit} className="border-t border-white/8 p-4">
                <div className="mb-3 flex flex-wrap gap-2">
                  {TEMPLATE_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setReply((prev) => (prev ? `${prev}\n\n${chip}: ` : `${chip}: `))}
                      className="inline-flex min-h-6 items-center rounded-full border border-white/10 bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--brand-accent)]/30 hover:text-[var(--text-primary)]"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
                <div className="flex items-end gap-2">
                  <label htmlFor="reply-message" className="sr-only">
                    Reply message
                  </label>
                  <textarea
                    id="reply-message"
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    rows={2}
                    placeholder="Type a reply or pick a template…"
                    className="flex-1 resize-none rounded-xl border border-white/10 bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]"
                  />
                  <button
                    type="submit"
                    disabled={!reply.trim()}
                    aria-label="Send reply"
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-accent)] text-brand-accent-foreground transition-colors hover:bg-[var(--brand-accent-hover)] disabled:opacity-40"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
