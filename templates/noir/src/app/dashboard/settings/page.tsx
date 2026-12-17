/* DEMO_CONTENT
 * Account-settings dashboard populated with fictional team and contact
 * records (Creative Director / Operations Lead / Customer Support).
 * Email addresses, role labels, and contact fields are placeholder
 * fixtures so the Settings UI has populated state in the demo build.
 * Replace with a real authenticated profile + persisted preferences
 * backend before production use.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const metadata: Metadata = {
  title: "Store Settings",
  description: "Configure your Noir store: brand details, shipping rules, payment methods, and team access.",
};

const settingSections = [
  {
    title: "Store Profile",
    fields: [
      { label: "Store name", value: "Noir" },
      { label: "Contact email", value: "hello@noir-studio.example" },
      { label: "Currency", value: "USD" },
      { label: "Default language", value: "English" },
    ],
  },
  {
    title: "Shipping Rules",
    fields: [
      { label: "Free shipping threshold", value: "$500" },
      { label: "Express surcharge", value: "$25" },
      { label: "Default carrier", value: "DHL Express" },
      { label: "Return window", value: "14 days" },
    ],
  },
  {
    title: "Payment",
    fields: [
      { label: "Stripe account", value: "acct_noir_live" },
      { label: "Apple Pay", value: "Enabled" },
      { label: "Google Pay", value: "Enabled" },
      { label: "Tax calculation", value: "Automatic (Stripe Tax)" },
    ],
  },
];

const teamMembers = [
  { name: "Creative Director", email: "creative@noir-studio.example", role: "Admin" },
  { name: "Operations Lead", email: "ops@noir-studio.example", role: "Manager" },
  { name: "Customer Support", email: "support@noir-studio.example", role: "Support" },
];

export default function SettingsPage() {
  return (
      <section className="section-frame">
        <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <Reveal as="div" className="space-y-2">
              <p className="eyebrow">Dashboard / Settings</p>
              <h1 className="section-title">Store Configuration</h1>
            </Reveal>
            <Button asChild variant="secondary" size="sm">
              <Link href="/dashboard/">Back to dashboard</Link>
            </Button>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {settingSections.map((section, si) => (
              <Reveal key={section.title} delay={0.1 * (si + 1)}>
                <div className="cut-panel p-6">
                  <p className="eyebrow mb-4">{section.title}</p>
                  <div className="grid gap-4">
                    {section.fields.map((f) => (
                      <div key={f.label}>
                        <label className="mb-1 block text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{f.label}</label>
                        <Input defaultValue={f.value} aria-label={f.label} />
                      </div>
                    ))}
                  </div>
                  <Button variant="secondary" size="sm" className="mt-4">Save changes</Button>
                </div>
              </Reveal>
            ))}

            <Reveal delay={0.4}>
              <div className="cut-panel p-6">
                <p className="eyebrow mb-4">Team Access</p>
                <div className="space-y-3">
                  {teamMembers.map((m) => (
                    <div key={m.email} className="flex items-center justify-between border-t border-border pt-3">
                      <div>
                        <p className="text-sm text-foreground">{m.name}</p>
                        <p className="text-[11px] text-muted-foreground">{m.email}</p>
                      </div>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{m.role}</span>
                    </div>
                  ))}
                </div>
                <Button variant="secondary" size="sm" className="mt-4">Invite member</Button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
  );
}
