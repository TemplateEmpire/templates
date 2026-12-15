"use client";

import { useCallback, useRef, useState } from "react";
import {
  Building2,
  Users,
  ArrowRight,
  ArrowLeft,
  UtensilsCrossed,
  Wine,
  Coffee,
  ChefHat,
  Loader2,
} from "lucide-react";

type VenueField = "name" | "type" | "capacity" | null;
const VENUE_ERROR_ID = "register-venue-error";

const VENUE_TYPES = [
  { id: "restaurant",    label: "Restaurant",     icon: UtensilsCrossed, description: "Full-service dining" },
  { id: "bar",           label: "Bar",            icon: Wine,            description: "Cocktail or wine venue" },
  { id: "cafe",          label: "Café",           icon: Coffee,          description: "All-day or daypart" },
  { id: "ghost-kitchen", label: "Ghost kitchen",  icon: ChefHat,         description: "Delivery-only / multi-brand" },
] as const;

type VenueTypeId = (typeof VENUE_TYPES)[number]["id"];

interface RegisterVenueStepProps {
  loading: boolean;
  onLaunch: (e: React.FormEvent) => void;
  onBack: () => void;
}

export function RegisterVenueStep({ loading, onLaunch, onBack }: RegisterVenueStepProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<VenueTypeId | "">("");
  const [capacity, setCapacity] = useState("");
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState<VenueField>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const typeRef = useRef<HTMLDivElement>(null);
  const capacityRef = useRef<HTMLInputElement>(null);

  const showFieldError = useCallback(
    (field: Exclude<VenueField, null>, message: string) => {
      setError(message);
      setErrorField(field);
      window.requestAnimationFrame(() => {
        if (field === "name") nameRef.current?.focus();
        else if (field === "type") typeRef.current?.focus();
        else if (field === "capacity") capacityRef.current?.focus();
      });
    },
    [],
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setError("");
      setErrorField(null);
      if (!name.trim()) { showFieldError("name", "Venue name is required."); return; }
      if (!type) { showFieldError("type", "Please choose a venue type."); return; }
      const capacityNum = Number(capacity);
      if (!capacity.trim() || !Number.isFinite(capacityNum) || capacityNum < 1 || capacityNum > 9999) {
        showFieldError("capacity", "Seating capacity must be a number between 1 and 9999.");
        return;
      }
      onLaunch(e);
    },
    [name, type, capacity, onLaunch, showFieldError],
  );

  return (
    <div>
      <h3 className="mb-1 text-lg font-semibold text-(--text-primary)">Tell us about your venue</h3>
      <p className="mb-6 text-sm text-(--text-tertiary)">
        We use this to set sensible defaults for your floor plan and kitchen display.
      </p>

      {error && (
        <div
          id={VENUE_ERROR_ID}
          role="alert"
          aria-live="assertive"
          className="mb-4 rounded-xl border border-[var(--severity-error)]/20 bg-[var(--severity-error)]/5 px-4 py-2.5 text-sm text-[var(--severity-error)]"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* Venue name */}
        <div>
          <label htmlFor="venue-name" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">
            Venue name
          </label>
          <div className="relative">
            <Building2 className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" />
            <input
              ref={nameRef}
              id="venue-name"
              type="text"
              autoComplete="organization"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errorField === "name") { setError(""); setErrorField(null); }
              }}
              aria-invalid={errorField === "name"}
              aria-describedby={errorField === "name" ? VENUE_ERROR_ID : undefined}
              placeholder="The Tangerine: Soho"
              className={`w-full rounded-xl border bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) ${
                errorField === "name" ? "border-[var(--severity-error)]/50" : "border-white/10"
              }`}
            />
          </div>
        </div>

        {/* Venue type — 4-button selector */}
        <fieldset>
          <legend className="mb-1.5 block text-sm font-medium text-(--text-secondary)">
            Venue type
          </legend>
          <div
            ref={typeRef}
            tabIndex={-1}
            role="radiogroup"
            aria-invalid={errorField === "type"}
            aria-describedby={errorField === "type" ? VENUE_ERROR_ID : undefined}
            className="grid grid-cols-2 gap-2"
          >
            {VENUE_TYPES.map((vt) => {
              const Icon = vt.icon;
              const selected = type === vt.id;
              return (
                <button
                  key={vt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    setType(vt.id);
                    if (errorField === "type") { setError(""); setErrorField(null); }
                  }}
                  className={`group flex flex-col items-start gap-2 rounded-xl border p-3 text-left transition-all ${
                    selected
                      ? "border-(--brand-accent) bg-(--brand-accent)/10 shadow-[0_0_16px_var(--brand-glow)]"
                      : errorField === "type"
                      ? "border-[var(--severity-error)]/50 bg-(--bg-elevated) hover:border-white/20"
                      : "border-white/10 bg-(--bg-elevated) hover:border-white/20"
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                      selected ? "bg-(--brand-accent)" : "bg-(--brand-accent)/10"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${selected ? "text-(--color-primary-foreground)" : "text-(--brand-accent)"}`}
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <p className={`text-sm font-medium ${selected ? "text-(--text-primary)" : "text-(--text-primary)"}`}>
                      {vt.label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-(--text-tertiary)">{vt.description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Seating capacity */}
        <div>
          <label htmlFor="venue-capacity" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">
            Seating capacity
          </label>
          <div className="relative">
            <Users className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" />
            <input
              ref={capacityRef}
              id="venue-capacity"
              type="number"
              inputMode="numeric"
              min={1}
              max={9999}
              value={capacity}
              onChange={(e) => {
                setCapacity(e.target.value);
                if (errorField === "capacity") { setError(""); setErrorField(null); }
              }}
              aria-invalid={errorField === "capacity"}
              aria-describedby={errorField === "capacity" ? VENUE_ERROR_ID : undefined}
              placeholder="64"
              className={`w-full rounded-xl border bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) ${
                errorField === "capacity" ? "border-[var(--severity-error)]/50" : "border-white/10"
              }`}
            />
          </div>
          <p className="mt-1.5 text-xs text-(--text-tertiary)">
            Total covers across all sittings. You can adjust this later.
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onBack}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-(--text-secondary) transition-colors hover:border-white/20 disabled:opacity-60"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-(--brand-accent) py-2.5 text-sm font-medium text-(--on-accent) transition-colors hover:bg-(--brand-accent-hover) disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Setting up your venue...
              </>
            ) : (
              <>
                Launch dashboard <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}