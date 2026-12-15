"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Loader2, CheckCircle2 } from "lucide-react";
import { MotionDiv } from "@/lib/motion";
import { smoothFadeUp } from "@/lib/animations/smooth";
/* DEMO_CONTENT */

export function ContactForm() {
  const [formState, setFormState] = useState<"idle" | "loading" | "success">("idle");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("general");
  const [message, setMessage] = useState("");
  const submitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    setFormState("loading");
    submitTimerRef.current = setTimeout(() => setFormState("success"), 1500);
  };

  return (
    <MotionDiv variants={smoothFadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="lg:col-span-3">
      <h2 className="mb-2 text-2xl font-semibold text-[var(--text-primary)]">Send us a message</h2>
      <p className="mb-4 text-sm text-[var(--text-secondary)]">Tell us about your team, timeline, or integration question.</p>
      <p className="mb-8 rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-4 py-2 text-xs text-[var(--text-tertiary)]">
        Live preview - submissions are simulated so you can evaluate the complete flow.
      </p>

      {formState === "success" ? (
        <MotionDiv
          variants={smoothFadeUp}
          initial="hidden"
          animate="visible"
          role="status"
          aria-live="polite"
          className="flex flex-col items-center rounded-lg border border-[var(--status-success)]/20 bg-[var(--status-success)]/5 p-12 text-center"
        >
          <CheckCircle2 className="mb-4 h-12 w-12 text-[var(--status-success)]" />
          <h3 className="mb-2 text-xl font-semibold text-[var(--text-primary)]">Message preview complete</h3>
          <p className="mb-6 text-sm text-[var(--text-secondary)]">The message has been captured for this preview flow.</p>
          <button
            type="button"
            onClick={() => {
              setFormState("idle");
              setName("");
              setEmail("");
              setMessage("");
            }}
            className="rounded-md bg-[var(--brand-accent)] px-6 py-2.5 text-sm font-medium text-[var(--bg-deep)] transition-colors hover:bg-[var(--brand-accent-hover)]"
          >
            Send another message
          </button>
        </MotionDiv>
      ) : (
        <form onSubmit={handleSubmit} aria-busy={formState === "loading"} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Name
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Smith"
                className="block w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-accent)]"
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Email
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane@company.com"
                className="block w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-accent)]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-subject" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Subject
            </label>
            <select
              id="contact-subject"
              name="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="block w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-base text-[var(--text-primary)] focus:border-[var(--brand-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-accent)]"
            >
              <option value="general">General inquiry</option>
              <option value="sales">Sales / Enterprise pricing</option>
              <option value="support">Technical support</option>
              <option value="partnership">Partnership / Integration</option>
              <option value="press">Press / Media</option>
            </select>
          </div>

          <div>
            <label htmlFor="contact-message" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Message
            </label>
            <textarea
              id="contact-message"
              name="message"
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us what you need help with..."
              className="block w-full resize-none rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-accent)]"
            />
          </div>

          <button
            type="submit"
            disabled={formState === "loading"}
            className="flex items-center gap-2 rounded-md bg-[var(--brand-accent)] px-5 py-2.5 text-sm font-medium text-[var(--bg-deep)] transition-colors hover:bg-[var(--brand-accent-hover)] disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
          >
            <span role="status" aria-live="polite" className="contents">
              {formState === "loading" ? (
                <>
                  <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> Sending…
                </>
              ) : (
                <>
                  <Send aria-hidden="true" className="h-4 w-4" /> Send message
                </>
              )}
            </span>
          </button>
        </form>
      )}
    </MotionDiv>
  );
}
