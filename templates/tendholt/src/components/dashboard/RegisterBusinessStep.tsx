"use client";

import { useCallback, useRef, useState } from "react";
import { Briefcase, MapPin, ArrowLeft, ArrowRight, Loader2 } from "lucide-react";

const BUSINESS_TYPES = [
  { value: "fitness", label: "Fitness & Wellness" },
  { value: "beauty", label: "Beauty & Grooming" },
  { value: "pet", label: "Pet Services" },
  { value: "home", label: "Home Services" },
  { value: "other", label: "Other" },
] as const;

type BusinessField = "businessName" | "location" | null;
const BIZ_ERROR_ID = "register-business-error";

interface RegisterBusinessStepProps {
  loading: boolean;
  onLaunch: (e: React.FormEvent) => void;
  onBack: () => void;
}

export function RegisterBusinessStep({ loading, onLaunch, onBack }: RegisterBusinessStepProps) {
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [location, setLocation] = useState("");
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState<BusinessField>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const locationRef = useRef<HTMLInputElement>(null);

  const showFieldError = useCallback((field: Exclude<BusinessField, null>, message: string) => {
    setError(message);
    setErrorField(field);
    window.requestAnimationFrame(() => {
      const ref = field === "businessName" ? nameRef : locationRef;
      ref.current?.focus();
    });
  }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setError("");
      setErrorField(null);
      if (!businessName.trim()) { showFieldError("businessName", "Business name is required."); return; }
      if (!location.trim()) { showFieldError("location", "Location is required."); return; }
      onLaunch(e);
    },
    [businessName, location, onLaunch, showFieldError],
  );

  return (
    <div>
      <h3 className="mb-1 text-lg font-semibold text-(--text-primary)">Tell us about your business</h3>
      <p className="mb-6 text-sm text-(--text-tertiary)">We&apos;ll tailor your Tendholt experience to your service type.</p>

      {error && (
        <div id={BIZ_ERROR_ID} role="alert" aria-live="assertive" className="mb-4 rounded-xl border border-[var(--severity-error)]/20 bg-[var(--severity-error)]/5 px-4 py-2.5 text-sm text-[var(--severity-error)]">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="biz-name" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Business name</label>
          <div className="relative">
            <Briefcase className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" />
            <input
              ref={nameRef}
              id="biz-name"
              type="text"
              autoComplete="organization"
              value={businessName}
              onChange={(e) => { setBusinessName(e.target.value); if (errorField === "businessName") { setError(""); setErrorField(null); } }}
              aria-invalid={errorField === "businessName"}
              aria-describedby={errorField === "businessName" ? BIZ_ERROR_ID : undefined}
              placeholder="Jane's Hair Studio"
              className={`w-full rounded-xl border bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) ${
                errorField === "businessName" ? "border-[var(--severity-error)]/50" : "border-tint/10"
              }`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="biz-type" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Service type</label>
          <select
            id="biz-type"
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            className="w-full rounded-xl border border-tint/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary)"
          >
            <option value="">Select your service type...</option>
            {BUSINESS_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="biz-location" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Location</label>
          <div className="relative">
            <MapPin className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" />
            <input
              ref={locationRef}
              id="biz-location"
              type="text"
              autoComplete="address-level2"
              value={location}
              onChange={(e) => { setLocation(e.target.value); if (errorField === "location") { setError(""); setErrorField(null); } }}
              aria-invalid={errorField === "location"}
              aria-describedby={errorField === "location" ? BIZ_ERROR_ID : undefined}
              placeholder="London, UK"
              className={`w-full rounded-xl border bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) ${
                errorField === "location" ? "border-[var(--severity-error)]/50" : "border-tint/10"
              }`}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center justify-center gap-2 rounded-xl border border-tint/10 px-4 py-2.5 text-sm font-medium text-(--text-secondary) transition-colors hover:border-tint/20"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-(--brand-accent) py-2.5 text-sm font-medium text-(--on-accent) transition-colors hover:bg-(--brand-accent-hover) disabled:opacity-70"
          >
            {loading ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Setting up...</>
            ) : (
              <><ArrowRight className="h-4 w-4" /> Launch Tendholt</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
