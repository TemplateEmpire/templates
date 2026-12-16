"use client";

import { Input } from "@/components/ui/input";

interface CalcEnergy {
  electricity: number;
  naturalGas: number;
  diesel: number;
  country: string;
}

interface CalcFleet {
  vehicles: number;
  vehicleMiles: number;
  airTravelMiles: number;
  headcount: number;
}

interface CalcSupplyChain {
  annualSpend: number;
  industryFactor: number;
}

export interface CalcState {
  energy: CalcEnergy;
  fleet: CalcFleet;
  supplyChain: CalcSupplyChain;
}

export const INITIAL_CALC_STATE: CalcState = {
  energy:      { electricity: 0, naturalGas: 0, diesel: 0, country: "US" },
  fleet:       { vehicles: 0, vehicleMiles: 0, airTravelMiles: 0, headcount: 0 },
  supplyChain: { annualSpend: 0, industryFactor: 0.8 },
};

export const INDUSTRY_FACTORS: { label: string; value: number }[] = [
  { label: "Manufacturing",  value: 1.2 },
  { label: "Retail",         value: 0.7 },
  { label: "Services",       value: 0.5 },
  { label: "Technology",     value: 0.6 },
  { label: "Other",          value: 0.8 },
];

export const STEPS = ["Energy & Utilities", "Fleet & Travel", "Supply Chain"];

function FieldRow({ htmlFor, label, hint, children }: { htmlFor: string; label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">{label}
        {hint && <span className="ml-1.5 text-xs text-muted-foreground font-normal">{hint}</span>}
      </label>
      {children}
    </div>
  );
}

function NumInput({ id, value, onChange }: { id: string; value: number; onChange: (v: number) => void }) {
  return (
    <Input
      id={id}
      type="number"
      min={0}
      value={value || ""}
      onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
      className="h-9"
    />
  );
}

type SetState = React.Dispatch<React.SetStateAction<CalcState>>;

export function EnergyStep({ state, setState }: { state: CalcState; setState: SetState }) {
  const ids = { electricity: "calc-electricity", naturalGas: "calc-natural-gas", diesel: "calc-diesel", country: "calc-country" };
  return (
    <>
      <h2 className="text-base font-semibold text-foreground">Energy &amp; Utilities</h2>
      <FieldRow htmlFor={ids.electricity} label="Electricity consumption" hint="(kWh/year)">
        <NumInput id={ids.electricity} value={state.energy.electricity}
          onChange={(v) => setState((p) => ({ ...p, energy: { ...p.energy, electricity: v } }))} />
      </FieldRow>
      <FieldRow htmlFor={ids.naturalGas} label="Natural gas" hint="(therms/year)">
        <NumInput id={ids.naturalGas} value={state.energy.naturalGas}
          onChange={(v) => setState((p) => ({ ...p, energy: { ...p.energy, naturalGas: v } }))} />
      </FieldRow>
      <FieldRow htmlFor={ids.diesel} label="Diesel fuel" hint="(gallons/year)">
        <NumInput id={ids.diesel} value={state.energy.diesel}
          onChange={(v) => setState((p) => ({ ...p, energy: { ...p.energy, diesel: v } }))} />
      </FieldRow>
      <FieldRow htmlFor={ids.country} label="Country" hint="grid emission factor auto-applied">
        <select
          id={ids.country}
          value={state.energy.country}
          onChange={(e) => setState((p) => ({ ...p, energy: { ...p.energy, country: e.target.value } }))}
          className="h-9 w-full rounded-lg border border-input bg-input px-3 text-sm text-foreground"
        >
          <option value="US">United States</option>
          <option value="DE">Germany</option>
          <option value="GB">United Kingdom</option>
          <option value="FR">France</option>
          <option value="AU">Australia</option>
          <option value="CN">China</option>
        </select>
      </FieldRow>
    </>
  );
}

export function FleetStep({ state, setState }: { state: CalcState; setState: SetState }) {
  const ids = { vehicles: "calc-vehicles", vehicleMiles: "calc-vehicle-miles", airTravel: "calc-air-travel", headcount: "calc-headcount" };
  return (
    <>
      <h2 className="text-base font-semibold text-foreground">Fleet &amp; Travel</h2>
      <FieldRow htmlFor={ids.vehicles} label="Company vehicles">
        <NumInput id={ids.vehicles} value={state.fleet.vehicles}
          onChange={(v) => setState((p) => ({ ...p, fleet: { ...p.fleet, vehicles: v } }))} />
      </FieldRow>
      <FieldRow htmlFor={ids.vehicleMiles} label="Annual vehicle miles">
        <NumInput id={ids.vehicleMiles} value={state.fleet.vehicleMiles}
          onChange={(v) => setState((p) => ({ ...p, fleet: { ...p.fleet, vehicleMiles: v } }))} />
      </FieldRow>
      <FieldRow htmlFor={ids.airTravel} label="Business air travel" hint="(miles/year)">
        <NumInput id={ids.airTravel} value={state.fleet.airTravelMiles}
          onChange={(v) => setState((p) => ({ ...p, fleet: { ...p.fleet, airTravelMiles: v } }))} />
      </FieldRow>
      <FieldRow htmlFor={ids.headcount} label="Employee headcount" hint="for commute estimation">
        <NumInput id={ids.headcount} value={state.fleet.headcount}
          onChange={(v) => setState((p) => ({ ...p, fleet: { ...p.fleet, headcount: v } }))} />
      </FieldRow>
    </>
  );
}

export function SupplyChainStep({ state, setState }: { state: CalcState; setState: SetState }) {
  const ids = { annualSpend: "calc-annual-spend", industry: "calc-industry" };
  return (
    <>
      <h2 className="text-base font-semibold text-foreground">Supply Chain</h2>
      <FieldRow htmlFor={ids.annualSpend} label="Annual procurement spend" hint="($M)">
        <NumInput id={ids.annualSpend} value={state.supplyChain.annualSpend}
          onChange={(v) => setState((p) => ({ ...p, supplyChain: { ...p.supplyChain, annualSpend: v } }))} />
      </FieldRow>
      <FieldRow htmlFor={ids.industry} label="Primary industry">
        <select
          id={ids.industry}
          value={state.supplyChain.industryFactor}
          onChange={(e) => setState((p) => ({
            ...p, supplyChain: { ...p.supplyChain, industryFactor: parseFloat(e.target.value) },
          }))}
          className="h-9 w-full rounded-lg border border-input bg-input px-3 text-sm text-foreground"
        >
          {INDUSTRY_FACTORS.map((f) => (
            <option key={f.label} value={f.value}>{f.label}</option>
          ))}
        </select>
      </FieldRow>
      <p className="text-xs text-muted-foreground bg-muted rounded-lg px-3 py-2">
        Spend-based approximation: annualSpend × industry factor tCO₂e per $M. Results are indicative.
      </p>
    </>
  );
}
