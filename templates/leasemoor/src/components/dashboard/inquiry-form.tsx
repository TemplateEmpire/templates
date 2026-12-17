"use client";

export default function InquiryForm() {
  return (
    <form onSubmit={(e) => e.preventDefault()} className="space-y-3" noValidate>
      <div>
        <label htmlFor="inq-name" className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
          Your name
        </label>
        <input
          id="inq-name"
          type="text"
          autoComplete="name"
          placeholder="Alex Rivera"
          className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
          style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
        />
      </div>
      <div>
        <label htmlFor="inq-email" className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
          Email
        </label>
        <input
          id="inq-email"
          type="email"
          autoComplete="email"
          placeholder="alex@email.com"
          className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
          style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
        />
      </div>
      <div>
        <label htmlFor="inq-message" className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
          Message
        </label>
        <textarea
          id="inq-message"
          rows={3}
          placeholder="I&apos;d like to schedule a viewing…"
          className="w-full rounded-xl border px-3 py-2 text-sm outline-none resize-none"
          style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
        />
      </div>
      <button
        type="submit"
        className="w-full rounded-xl py-2.5 text-sm font-semibold transition-colors"
        style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}
      >
        Send enquiry
      </button>
    </form>
  );
}
