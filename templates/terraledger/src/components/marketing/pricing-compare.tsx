/* DEMO_CONTENT — This file renders the /pricing page's plan comparison matrix.
   Feature names, tier availability, and limit strings are illustrative only —
   replace every row with your real plan coverage before publishing. */

import { Check, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

type FeatureValue = boolean | string;

interface Feature {
  name: string;
  startup: FeatureValue;
  scale: FeatureValue;
  enterprise: FeatureValue;
}

// CUSTOMISE: Replace every row with your real per-plan feature coverage. The
// column names (startup/scale/enterprise) must match the plan ids used in
// pricing-plans.tsx.
const FEATURES: Feature[] = [
  { name: 'Scope 1 & 2 tracking',  startup: true,      scale: true,      enterprise: true },
  { name: 'Scope 3 tracking',       startup: false,     scale: true,      enterprise: true },
  { name: 'CSRD reporting',         startup: false,     scale: true,      enterprise: true },
  { name: 'TCFD reporting',         startup: false,     scale: true,      enterprise: true },
  { name: 'Supply chain mapping',   startup: false,     scale: true,      enterprise: true },
  { name: 'API access',             startup: 'Limited', scale: true,      enterprise: true },
  { name: 'SSO',                    startup: false,     scale: false,     enterprise: true },
  { name: 'Dedicated CSM',          startup: false,     scale: true,      enterprise: true },
];

function FeatureCell({ value }: { value: FeatureValue }) {
  if (typeof value === 'string') {
    return <span className="text-sm text-muted-foreground">{value}</span>;
  }
  return value ? (
    <>
      <Check className="h-5 w-5 text-primary mx-auto" aria-hidden="true" />
      <span className="sr-only">Included</span>
    </>
  ) : (
    <>
      <Minus className="h-5 w-5 text-muted-foreground/40 mx-auto" aria-hidden="true" />
      <span className="sr-only">Not included</span>
    </>
  );
}

export function PricingCompare() {
  return (
    <div style={{ marginTop: 'clamp(2.5rem, 5vh, 5rem)' }}>
      <h2 className="text-2xl font-bold text-center mb-8">Compare plans</h2>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-2">
              <th className="py-4 px-6 text-left font-medium text-muted-foreground w-1/2">
                Feature
              </th>
              {(['Startup', 'Scale', 'Enterprise'] as const).map((plan) => (
                <th key={plan} className="py-4 px-6 text-center font-semibold text-foreground">
                  {plan}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FEATURES.map((feature, i) => (
              <tr key={feature.name} className={cn('border-b border-border last:border-0', i % 2 === 0 ? 'bg-background' : 'bg-surface-2')}>
                <td className="py-4 px-6 font-medium">{feature.name}</td>
                <td className="py-4 px-6 text-center"><FeatureCell value={feature.startup} /></td>
                <td className="py-4 px-6 text-center"><FeatureCell value={feature.scale} /></td>
                <td className="py-4 px-6 text-center"><FeatureCell value={feature.enterprise} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

