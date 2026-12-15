"use client";

import { useState, type FormEvent } from "react";
import { MotionDiv } from "@/lib/motion";
import { ArrowUpRight, Check, CreditCard, FileText, Lock, Zap } from "lucide-react";

/* DEMO_CONTENT */

type PlanName = "Free" | "Pro" | "Enterprise";

const PLANS: Array<{
  name: PlanName;
  price: string;
  period: string;
  features: string[];
}> = [
  {
    name: "Free",
    price: "$0",
    period: "/ month",
    features: ["1,000 API requests / month", "2 API keys", "Community support", "1 webhook endpoint", "7-day event retention"],
  },
  {
    name: "Pro",
    price: "$49",
    period: "/ month",
    features: [
      "500,000 API requests / month",
      "Unlimited API keys",
      "Priority support",
      "25 webhook endpoints",
      "90-day event retention",
      "Audit logs",
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    features: [
      "Volume-based API limits",
      "Custom usage limits",
      "Dedicated support engineer",
      "99.97% uptime SLA",
      "Custom SLAs",
      "Continuous compliance monitoring",
      "Audit-ready evidence exports",
      "Custom domains",
      "Advanced access controls",
    ],
  },
];

const INVOICES = [
  { id: "INV-2025-03", date: "Mar 1, 2025", amount: "$49.00", status: "paid" },
  { id: "INV-2025-02", date: "Feb 1, 2025", amount: "$49.00", status: "paid" },
  { id: "INV-2025-01", date: "Jan 1, 2025", amount: "$49.00", status: "paid" },
  { id: "INV-2024-12", date: "Dec 1, 2024", amount: "$49.00", status: "paid" },
];

export const MINI_STATS = [
  { value: "8", label: "API Keys" },
  { value: "7", label: "Webhooks" },
  { value: "24.8K", label: "Events stored" },
];

export function PaymentMethodPanel() {
  const [cardLast4, setCardLast4] = useState("4242");
  const [expiry, setExpiry] = useState("08 / 27");
  const [showForm, setShowForm] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [newExpiry, setNewExpiry] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  function updateCard(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const digits = cardNumber.replace(/\D/g, "");
    if (digits.length < 4 || !newExpiry.trim()) return;
    setCardLast4(digits.slice(-4));
    setExpiry(newExpiry.trim());
    setCardNumber("");
    setNewExpiry("");
    setShowForm(false);
    setStatusMessage("Payment method updated.");
  }

  return (
    <MotionDiv
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.14, ease: "easeOut" }}
      className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-5"
    >
      <p className="text-xs font-medium text-[var(--text-primary)]">Payment method</p>
      <div className="mt-4 flex items-center gap-3 rounded-md border border-[var(--border-primary)] bg-[var(--bg-elevated)] px-3 py-3">
        <div className="flex h-8 w-12 items-center justify-center rounded bg-[var(--bg-deep)] text-[10px] font-bold tracking-widest text-[var(--text-secondary)]">
          VISA
        </div>
        <div className="flex-1">
          <p className="text-sm text-[var(--text-primary)]">**** **** **** {cardLast4}</p>
          <p className="text-xs text-[var(--text-tertiary)]">Expires {expiry}</p>
        </div>
        <CreditCard className="h-4 w-4 shrink-0 text-[var(--text-tertiary)]" />
      </div>
      <button
        type="button"
        onClick={() => setShowForm((open) => !open)}
        aria-expanded={showForm}
        className="mt-3 min-h-11 w-full rounded-md border border-[var(--border-primary)] px-4 text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
      >
        {showForm ? "Cancel update" : "Update card"}
      </button>

      {showForm && (
        <form onSubmit={updateCard} className="mt-3 space-y-3 border-t border-[var(--border-primary)] pt-3">
          <div>
            <label htmlFor="card-number" className="text-xs font-medium text-[var(--text-secondary)]">
              Card number
            </label>
            <input
              id="card-number"
              inputMode="numeric"
              value={cardNumber}
              onChange={(event) => setCardNumber(event.target.value)}
              placeholder="4242 4242 4242 4242"
              className="mt-1.5 w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-accent)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]"
              required
            />
          </div>
          <div>
            <label htmlFor="card-expiry" className="text-xs font-medium text-[var(--text-secondary)]">
              Expiry
            </label>
            <input
              id="card-expiry"
              value={newExpiry}
              onChange={(event) => setNewExpiry(event.target.value)}
              placeholder="09 / 29"
              className="mt-1.5 w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-accent)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]"
              required
            />
          </div>
          <button
            type="submit"
            className="min-h-10 w-full rounded-md bg-[var(--brand-accent)] px-4 text-sm font-medium text-[var(--bg-deep)] transition-colors hover:bg-[var(--brand-accent-hover)]"
          >
            Save card
          </button>
        </form>
      )}

      {statusMessage && (
        <p role="status" aria-live="polite" className="mt-3 text-xs text-[var(--status-success)]">
          {statusMessage}
        </p>
      )}

      <div className="mt-4 border-t border-[var(--border-primary)] pt-4">
        <p className="text-xs font-medium text-[var(--text-primary)]">Next invoice</p>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-xs text-[var(--text-tertiary)]">Apr 1, 2025</span>
          <span className="text-sm font-semibold text-[var(--text-primary)]">$49.00</span>
        </div>
      </div>
      <p className="mt-4 flex items-center gap-1 text-[10px] text-[var(--text-tertiary)]">
        <Lock aria-hidden="true" className="h-3 w-3" /> Secure billing
      </p>
    </MotionDiv>
  );
}

export function PlanComparison() {
  const [currentPlan, setCurrentPlan] = useState<PlanName>("Pro");
  const [salesOpen, setSalesOpen] = useState(false);
  const [salesEmail, setSalesEmail] = useState("");
  const [company, setCompany] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  function choosePlan(plan: PlanName): void {
    if (plan === currentPlan) return;
    if (plan === "Enterprise") {
      setSalesOpen(true);
      setStatusMessage("");
      return;
    }
    setCurrentPlan(plan);
    setSalesOpen(false);
    setStatusMessage(`${plan} plan selected.`);
  }

  function contactSales(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setSalesOpen(false);
    setStatusMessage(`Sales request queued for ${company.trim() || salesEmail.trim()}.`);
    setSalesEmail("");
    setCompany("");
  }

  return (
    <div>
      <MotionDiv
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, delay: 0.24, ease: "easeOut" }}
      >
        <h2 className="mb-3 text-sm font-medium text-[var(--text-primary)]">Plans</h2>
      </MotionDiv>
      <div className="grid gap-3 sm:grid-cols-3">
        {PLANS.map((plan, i) => {
          const isCurrent = currentPlan === plan.name;
          return (
            <MotionDiv
              key={plan.name}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.45,
                delay: 0.3 + i * 0.09,
                ease: "easeOut",
              }}
              className={`rounded-lg border p-4 ${isCurrent ? "border-[var(--brand-accent)] bg-[var(--bg-surface)]" : "border-[var(--border-primary)] bg-[var(--bg-surface)]"}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[var(--text-primary)]">{plan.name}</span>
                {isCurrent && (
                  <span className="rounded-full bg-[var(--brand-accent)]/10 px-2 py-0.5 text-[10px] font-medium text-[var(--brand-accent-text)]">
                    Current
                  </span>
                )}
              </div>
              <p className="mt-1 text-xl font-bold text-[var(--text-primary)]">
                {plan.price}
                <span className="ml-1 text-xs font-normal text-[var(--text-tertiary)]">{plan.period}</span>
              </p>
              <ul className="mt-3 space-y-1.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-1.5 text-xs text-[var(--text-secondary)]">
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-[var(--brand-accent)]" />
                    {feature}
                  </li>
                ))}
              </ul>
              {!isCurrent && (
                <button
                  type="button"
                  onClick={() => choosePlan(plan.name)}
                  className={`mt-4 min-h-11 w-full rounded-md px-4 text-xs font-medium transition-colors ${plan.name === "Enterprise" ? "border border-[var(--border-primary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]" : "bg-[var(--brand-accent)] text-[var(--bg-deep)] hover:bg-[var(--brand-accent-hover)]"}`}
                >
                  {plan.name === "Enterprise" ? "Contact sales" : plan.name === "Free" ? "Switch to Free" : "Upgrade"}
                  {plan.name === "Pro" && <Zap className="ml-1 inline h-3 w-3" />}
                </button>
              )}
            </MotionDiv>
          );
        })}
      </div>

      {salesOpen && (
        <MotionDiv
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="mt-3 rounded-lg border border-[var(--brand-accent)]/30 bg-[var(--bg-surface)] p-4"
        >
          <form onSubmit={contactSales} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <div>
              <label htmlFor="sales-email" className="text-xs font-medium text-[var(--text-secondary)]">
                Work email
              </label>
              <input
                id="sales-email"
                type="email"
                value={salesEmail}
                onChange={(event) => setSalesEmail(event.target.value)}
                placeholder="you@company.com"
                className="mt-1.5 w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-accent)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]"
                required
              />
            </div>
            <div>
              <label htmlFor="company-name" className="text-xs font-medium text-[var(--text-secondary)]">
                Company
              </label>
              <input
                id="company-name"
                value={company}
                onChange={(event) => setCompany(event.target.value)}
                placeholder="Northbeam"
                className="mt-1.5 w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-accent)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]"
              />
            </div>
            <button
              type="submit"
              className="min-h-10 rounded-md bg-[var(--brand-accent)] px-4 text-sm font-medium text-[var(--bg-deep)] transition-colors hover:bg-[var(--brand-accent-hover)]"
            >
              Request quote
            </button>
          </form>
        </MotionDiv>
      )}

      {statusMessage && (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 rounded-md border border-[var(--border-primary)] bg-[var(--bg-surface)] px-4 py-2 text-sm text-[var(--text-secondary)]"
        >
          {statusMessage}
        </p>
      )}
    </div>
  );
}

export function InvoiceHistory() {
  const [selectedInvoice, setSelectedInvoice] = useState<string | null>(null);

  return (
    <div>
      <MotionDiv
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, delay: 0.48, ease: "easeOut" }}
      >
        <h2 className="mb-3 text-sm font-medium text-[var(--text-primary)]">Invoice history</h2>
      </MotionDiv>
      <div className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)]">
        {INVOICES.map((invoice, i) => {
          const open = selectedInvoice === invoice.id;
          return (
            <div key={invoice.id} className={i < INVOICES.length - 1 ? "border-b border-[var(--border-primary)]" : ""}>
              <MotionDiv
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.35,
                  delay: 0.54 + i * 0.07,
                  ease: "easeOut",
                }}
                className="flex items-center justify-between px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-[var(--text-tertiary)]" />
                  <div>
                    <p className="text-sm text-[var(--text-primary)]">{invoice.id}</p>
                    <p className="text-xs text-[var(--text-tertiary)]">{invoice.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm tabular-nums text-[var(--text-secondary)]">{invoice.amount}</span>
                  <span className="rounded-full bg-[var(--status-success)]/10 px-2 py-0.5 text-[10px] font-medium text-[var(--status-success)]">
                    {invoice.status}
                  </span>
                  <button
                    type="button"
                    aria-label={`${open ? "Hide" : "View"} ${invoice.id}`}
                    aria-expanded={open}
                    onClick={() => setSelectedInvoice(open ? null : invoice.id)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-[var(--text-tertiary)] transition-colors hover:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </MotionDiv>
              {open && (
                <div className="border-t border-[var(--border-primary)] bg-[var(--bg-deep)] px-4 py-3 text-xs text-[var(--text-tertiary)]">
                  <div className="flex items-center justify-between">
                    <span>Pro plan subscription</span>
                    <span className="font-mono text-[var(--text-secondary)]">{invoice.amount}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span>Payment status</span>
                    <span className="capitalize text-[var(--status-success)]">{invoice.status}</span>
                  </div>
                  <p className="mt-3">Invoice preview opened for {invoice.id}.</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
