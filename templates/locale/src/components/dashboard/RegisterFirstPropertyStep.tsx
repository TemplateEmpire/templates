/* DEMO_CONTENT
 * Registration step 2 of 2 — first property setup.
 * Developers wire the actual property creation into the submit handler;
 * the form here demonstrates the data shape and validation flow.
 */
"use client";

import { useCallback, useRef, useState } from "react";
import { Home, Hotel, BedDouble, Building2, MapPin, Loader2, ArrowLeft, Check, Sparkles } from "lucide-react";

type PropertyType = "Apartment" | "Villa" | "Hotel" | "Hostel";
type PropertyField = "name" | "city" | "country" | "type" | null;
const PROPERTY_ERROR_ID = "register-property-error";

interface PropertyTypeOption {
  id: PropertyType;
  icon: typeof Home;
  description: string;
}

const PROPERTY_TYPES: PropertyTypeOption[] = [
  { id: "Apartment", icon: Building2, description: "1–3 BR · single unit" },
  { id: "Villa",     icon: Home,      description: "Whole house · 4+ guests" },
  { id: "Hotel",     icon: Hotel,     description: "Multi-room · daily turnover" },
  { id: "Hostel",    icon: BedDouble, description: "Dorms or shared rooms" },
];

interface RegisterFirstPropertyStepProps {
  loading: boolean;
  onLaunch: (e: React.FormEvent) => void;
  onBack: () => void;
}

export function RegisterFirstPropertyStep({ loading, onLaunch, onBack }: RegisterFirstPropertyStepProps) {
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [propertyType, setPropertyType] = useState<PropertyType | "">("");
  const [minStay, setMinStay] = useState("2");
  const [baseRate, setBaseRate] = useState("");
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState<PropertyField>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const countryRef = useRef<HTMLInputElement>(null);

  const showFieldError = useCallback((field: Exclude<PropertyField, null>, message: string) => {
    setError(message);
    setErrorField(field);
    window.requestAnimationFrame(() => {
      if (field === "name") nameRef.current?.focus();
      else if (field === "city") cityRef.current?.focus();
      else if (field === "country") countryRef.current?.focus();
      // For "type", focus stays — the type-selector is visible above the fold.
    });
  }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setError("");
      setErrorField(null);
      if (!name.trim()) { showFieldError("name", "Property name is required."); return; }
      if (!city.trim()) { showFieldError("city", "City is required."); return; }
      if (!country.trim()) { showFieldError("country", "Country is required."); return; }
      if (!propertyType) { showFieldError("type", "Pick a property type."); return; }
      onLaunch(e);
    },
    [name, city, country, propertyType, onLaunch, showFieldError],
  );

  return (
    <div>
      <h3 className="mb-1 text-lg font-semibold text-[var(--text-primary)]">Add your first property</h3>
      <p className="mb-6 text-sm text-[var(--text-tertiary)]">
        Just the basics: you can fine-tune everything after launch.
      </p>

      {error && (
        <div
          id={PROPERTY_ERROR_ID}
          role="alert"
          aria-live="assertive"
          className="mb-4 rounded-xl border border-[var(--severity-error)]/20 bg-[var(--severity-error)]/5 px-4 py-2.5 text-sm text-[var(--severity-error)]"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Property name */}
        <div>
          <label htmlFor="prop-name" className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
            Property name
          </label>
          <div className="relative">
            <Home className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
            <input
              ref={nameRef}
              id="prop-name"
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); if (errorField === "name") { setError(""); setErrorField(null); } }}
              aria-invalid={errorField === "name"}
              aria-describedby={errorField === "name" ? PROPERTY_ERROR_ID : undefined}
              placeholder="The Tangerine Loft"
              className={`w-full rounded-xl border bg-[var(--bg-elevated)] py-2.5 pr-4 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] ${
                errorField === "name" ? "border-[var(--severity-error)]/50" : "border-white/10"
              }`}
            />
          </div>
        </div>

        {/* City + country */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="prop-city" className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
              City
            </label>
            <div className="relative">
              <MapPin className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
              <input
                ref={cityRef}
                id="prop-city"
                type="text"
                value={city}
                onChange={(e) => { setCity(e.target.value); if (errorField === "city") { setError(""); setErrorField(null); } }}
                aria-invalid={errorField === "city"}
                aria-describedby={errorField === "city" ? PROPERTY_ERROR_ID : undefined}
                placeholder="Lisbon"
                className={`w-full rounded-xl border bg-[var(--bg-elevated)] py-2.5 pr-4 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] ${
                  errorField === "city" ? "border-[var(--severity-error)]/50" : "border-white/10"
                }`}
              />
            </div>
          </div>
          <div>
            <label htmlFor="prop-country" className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
              Country
            </label>
            <input
              ref={countryRef}
              id="prop-country"
              type="text"
              value={country}
              onChange={(e) => { setCountry(e.target.value); if (errorField === "country") { setError(""); setErrorField(null); } }}
              aria-invalid={errorField === "country"}
              aria-describedby={errorField === "country" ? PROPERTY_ERROR_ID : undefined}
              placeholder="Portugal"
              className={`w-full rounded-xl border bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] ${
                errorField === "country" ? "border-[var(--severity-error)]/50" : "border-white/10"
              }`}
            />
          </div>
        </div>

        {/* Property type — radio group */}
        <fieldset
          aria-describedby={errorField === "type" ? PROPERTY_ERROR_ID : undefined}
          aria-invalid={errorField === "type"}
        >
          <legend className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
            Property type
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {PROPERTY_TYPES.map((opt) => {
              const Icon = opt.icon;
              const selected = propertyType === opt.id;
              return (
                <label
                  key={opt.id}
                  className={`relative flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-all ${
                    selected
                      ? "border-[var(--brand-accent)]/60 bg-[var(--brand-accent)]/8"
                      : errorField === "type"
                        ? "border-[var(--severity-error)]/40 bg-[var(--bg-elevated)]"
                        : "border-white/10 bg-[var(--bg-elevated)] hover:border-white/20"
                  }`}
                >
                  <input
                    type="radio"
                    name="property-type"
                    value={opt.id}
                    checked={selected}
                    onChange={() => {
                      setPropertyType(opt.id);
                      if (errorField === "type") { setError(""); setErrorField(null); }
                    }}
                    className="sr-only"
                  />
                  <div
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                      selected ? "bg-[var(--brand-accent)]/20" : "bg-white/5"
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 ${selected ? "text-[var(--brand-accent)]" : "text-[var(--text-tertiary)]"}`}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-medium ${
                        selected ? "text-[var(--brand-accent)]" : "text-[var(--text-primary)]"
                      }`}
                    >
                      {opt.id}
                    </p>
                    <p className="text-[11px] text-[var(--text-tertiary)] leading-tight">
                      {opt.description}
                    </p>
                  </div>
                  {selected && (
                    <Check
                      className="absolute right-2 top-2 h-3.5 w-3.5 text-[var(--brand-accent)]"
                      aria-hidden="true"
                    />
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Min stay + base rate (optional, can fine-tune later) */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="prop-minstay" className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
              Min stay (nights)
            </label>
            <select
              id="prop-minstay"
              value={minStay}
              onChange={(e) => setMinStay(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-primary)]"
            >
              <option value="1">1 night</option>
              <option value="2">2 nights</option>
              <option value="3">3 nights</option>
              <option value="7">7 nights</option>
            </select>
          </div>
          <div>
            <label htmlFor="prop-rate" className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
              Base rate
            </label>
            <input
              id="prop-rate"
              type="text"
              inputMode="numeric"
              value={baseRate}
              onChange={(e) => setBaseRate(e.target.value)}
              placeholder="e.g. €145"
              className="w-full rounded-xl border border-white/10 bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]"
            />
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onBack}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:border-white/20 disabled:opacity-60"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--brand-accent)] py-2.5 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-[var(--brand-accent-hover)] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Setting up your dashboard…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Launch dashboard
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
