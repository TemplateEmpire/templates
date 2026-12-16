"use client";

/*
 * Contact form — Motion entry animations converted to CSS keyframes.
 *
 * - Submitted success block: `scale 0.95 → 1` migrated to `animate-scale-in`
 *   (one-shot conditional mount, no exit animation — CSS is the right tool).
 * - Per-field stagger: `animate-fade-up` with `animationDelay` step of 80ms.
 *
 * `"use client"` is retained because the form owns React state
 * (`projectType`, `budget`, `submitted`, `loading`) and event handlers.
 */

import { useState, type FormEvent } from "react";
import { CheckCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ProjectType = "brand" | "web" | "product" | "marketing" | "other";
type Budget = "< £25k" | "£25k – 75k" | "£75k – 150k" | "£150k + " | "Not sure";

const PROJECT_TYPES: { value: ProjectType; label: string }[] = [
  { value: "brand", label: "Brand & Identity" },
  { value: "web", label: "Web Design & Dev" },
  { value: "product", label: "Product Design" },
  { value: "marketing", label: "Growth & Marketing" },
  { value: "other", label: "Something else" },
];

const BUDGETS: Budget[] = ["< £25k", "£25k – 75k", "£75k – 150k", "£150k + ", "Not sure"];

const inputClass = [
  "w-full rounded-[var(--radius-input)] px-4 py-3",
  "bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]",
  "border border-[var(--border-default)] focus:border-[var(--border-focus)] focus-visible:outline-none",
  "text-[length:var(--fs-base)] transition-colors",
].join(" ");

export function ContactForm() {
  const [projectType, setProjectType] = useState<ProjectType | "">("");
  const [budget, setBudget] = useState<Budget | "">("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    // Simulate async (demo-only)
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1200);
  }

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="animate-scale-in flex flex-col items-center justify-center text-center py-16 gap-5"
      >
        <div
          className="h-14 w-14 rounded-full flex items-center justify-center"
          style={{ backgroundColor: "var(--accent-subtle)" }}
        >
          <CheckCircle
            size={28}
            style={{ color: "var(--accent)" }}
            aria-hidden="true"
          />
        </div>
        <h3 className="font-[family-name:var(--font-display)] font-bold text-[var(--text-primary)] text-[length:var(--fs-xl)]">
          We&apos;ve got your message
        </h3>
        <p className="text-[var(--text-secondary)] max-w-sm">
          Thanks for reaching out. A member of our team will be in touch within one business day.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Start a project enquiry"
      aria-busy={loading}
    >
      <div className="flex flex-col gap-7">
        {/* Name + Email */}
        <div
          className="animate-fade-up grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <div className="flex flex-col gap-2">
            <label
              htmlFor="name"
              className="text-[var(--text-secondary)] text-[length:var(--fs-sm)] font-medium"
            >
              Your name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              autoComplete="name"
              placeholder="Alex Johnson"
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label
              htmlFor="email"
              className="text-[var(--text-secondary)] text-[length:var(--fs-sm)] font-medium"
            >
              Work email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="alex@company.com"
              className={inputClass}
            />
          </div>
        </div>

        {/* Company */}
        <div
          className="animate-fade-up flex flex-col gap-2"
          style={{ animationDelay: "80ms" }}
        >
          <label
            htmlFor="company"
            className="text-[var(--text-secondary)] text-[length:var(--fs-sm)] font-medium"
          >
            Company / Project name
          </label>
          <input
            id="company"
            name="company"
            type="text"
            autoComplete="organization"
            placeholder="Acme Corp"
            className={inputClass}
          />
        </div>

        {/* Project type */}
        <fieldset
          className="animate-fade-up flex flex-col gap-3"
          style={{ animationDelay: "160ms" }}
        >
          <legend className="text-[var(--text-secondary)] text-[length:var(--fs-sm)] font-medium">
            What do you need? <span className="text-[var(--text-tertiary)]">(optional)</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {PROJECT_TYPES.map((pt) => (
              <button
                key={pt.value}
                type="button"
                onClick={() =>
                  setProjectType((prev) => (prev === pt.value ? "" : pt.value))
                }
                aria-pressed={projectType === pt.value}
                className={cn(
                  "px-3.5 py-2 rounded-lg text-[length:var(--fs-sm)] font-medium border transition-all",
                  projectType === pt.value
                    ? "bg-[var(--accent-subtle)] text-[var(--accent-text)] border-[var(--accent-border)]"
                    : "bg-transparent text-[var(--text-secondary)] border-[var(--border-default)] hover:border-[var(--border-strong)]"
                )}
              >
                {pt.label}
              </button>
            ))}
          </div>
          <input type="hidden" name="projectType" value={projectType} />
        </fieldset>

        {/* Budget */}
        <div
          className="animate-fade-up flex flex-col gap-2"
          style={{ animationDelay: "240ms" }}
        >
          <label
            htmlFor="budget"
            className="text-[var(--text-secondary)] text-[length:var(--fs-sm)] font-medium"
          >
            Rough budget <span className="text-[var(--text-tertiary)]">(optional)</span>
          </label>
          <select
            id="budget"
            name="budget"
            value={budget}
            onChange={(e) => setBudget(e.target.value as Budget)}
            className={cn(inputClass, "appearance-none cursor-pointer")}
            aria-label="Select budget range"
          >
            <option value="">Select a range…</option>
            {BUDGETS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        {/* Message */}
        <div
          className="animate-fade-up flex flex-col gap-2"
          style={{ animationDelay: "320ms" }}
        >
          <label
            htmlFor="message"
            className="text-[var(--text-secondary)] text-[length:var(--fs-sm)] font-medium"
          >
            Tell us about your project
          </label>
          <textarea
            id="message"
            name="message"
            required
            rows={5}
            placeholder="Share context: what are you building, what's the challenge, when do you need to move?"
            className={cn(inputClass, "resize-none")}
          />
        </div>

        <div
          className="animate-fade-up flex justify-center sm:justify-start"
          style={{ animationDelay: "400ms" }}
        >
          <Button
            type="submit"
            size="lg"
            disabled={loading}
            className="w-full sm:w-auto"
          >
            {loading ? "Sending…" : "Send enquiry"}
            {!loading && <Send size={15} aria-hidden="true" />}
          </Button>
        </div>
      </div>
    </form>
  );
}
