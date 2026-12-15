"use client";

import { SpotlightCard } from "@/components/ui/spotlight-card";
import { IntegrationNexus } from "@/components/ui/integration-nexus";
import { Webhook, Search, Database, MessageSquare, CreditCard, Mail, BarChart2, Globe, ShoppingCart, FileText, Users, Zap, Share2, Bell, Code } from "lucide-react";
import { useState } from "react";
import { SITE_CONFIG } from "@/config/site";

/* DEMO_CONTENT — Featured integrations from the 100+ catalogue.
 * Replace with your actual integration registry before publishing. */
const INTEGRATIONS = [
  { id: "billing", name: "Billing Sync", desc: "Sync MRR and subscription telemetry in real time.", icon: CreditCard, cat: "Finance", active: true },
  { id: "crm-sync", name: "CRM Sync", desc: "Bi-directional sync with your CRM for pipeline tracking.", icon: Database, cat: "CRM", active: true },
  { id: "team-chat", name: "Team Chat", desc: "Send automated anomaly alerts directly to team channels.", icon: MessageSquare, cat: "Comms", active: false },
  { id: "email-marketing", name: "Email Marketing", desc: "Export dynamic audiences to your email platform.", icon: Mail, cat: "Marketing", active: false },
  { id: "webhooks", name: "Custom Webhooks", desc: "Listen for real-time engagement events on your server.", icon: Webhook, cat: "Dev", active: true },
  { id: "analytics", name: "Analytics Bridge", desc: "Push send, open, and click events to your analytics tool.", icon: BarChart2, cat: "Analytics", active: true },
  { id: "landing-pages", name: "Landing Pages", desc: "Sync form submissions from your landing-page builder.", icon: Globe, cat: "Marketing", active: false },
  { id: "ecommerce", name: "E-commerce", desc: "Trigger post-purchase flows from your storefront.", icon: ShoppingCart, cat: "Commerce", active: false },
  { id: "forms", name: "Form Capture", desc: "Route web form submissions into contact segments.", icon: FileText, cat: "Marketing", active: true },
  { id: "crm-contacts", name: "Contact Sync", desc: "Keep contact records in sync across every platform.", icon: Users, cat: "CRM", active: false },
  { id: "automation", name: "Workflow Automation", desc: "Trigger cross-tool automations from campaign events.", icon: Zap, cat: "Dev", active: false },
  { id: "social", name: "Social Audiences", desc: "Push email segments to social ad platforms.", icon: Share2, cat: "Ads", active: false },
  { id: "push", name: "Push Notifications", desc: "Coordinate email and push campaigns in one canvas.", icon: Bell, cat: "Comms", active: false },
  { id: "sms", name: "SMS Gateway", desc: "Add SMS touchpoints to multi-channel automations.", icon: MessageSquare, cat: "Comms", active: false },
  { id: "api", name: "REST API", desc: "Build custom integrations with the full platform API.", icon: Code, cat: "Dev", active: true },
];

export default function IntegrationsPage() {
  const [toggleStates, setToggleStates] = useState<Record<string, boolean>>(
    Object.fromEntries(INTEGRATIONS.map(i => [i.id, i.active]))
  );

  return (
      <div className="space-y-6 md:space-y-8 animate-in fade-in zoom-in-95 duration-500">
        
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
           <div>
             <p className="text-(--muted-fg) text-sm font-medium">Connect {SITE_CONFIG.name} Intelligence with your workspace</p>
           </div>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-(--muted-fg)" />
            <input type="text" aria-label="Search integrations" placeholder="Search 100+ integrations..." className="pl-9 pr-4 py-2 bg-(--card) border border-(--border) rounded-lg text-sm text-(--fg) focus:outline-none focus:ring-1 focus:ring-(--primary) w-full sm:w-80" />
          </div>
        </div>

        {/* Nexus Architecture */}
        <div className="w-full">
          <IntegrationNexus />
        </div>

        {/* Integration Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {INTEGRATIONS.map((int) => {
            const isActive = toggleStates[int.id];
            
            return (
              <SpotlightCard key={int.id} className={`bg-(--card) rounded-2xl p-6 transition-all duration-300 border ${isActive ? 'border-(--primary)/50 card-shadow-premium' : 'border-(--border) card-shadow'}`}>
                <div className="flex justify-between items-start mb-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${isActive ? 'bg-(--primary)/10 text-(--primary) border-(--primary)/20' : 'bg-(--muted)/50 text-(--muted-fg) border-transparent'}`}>
                    <int.icon size={22} />
                  </div>
                  
                  {/* Status Toggle Switch */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isActive}
                    aria-label={`${isActive ? "Disable" : "Enable"} ${int.name} integration`}
                    onClick={() => setToggleStates(s => ({ ...s, [int.id]: !s[int.id] }))}
                    className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring) focus-visible:ring-offset-2 focus-visible:ring-offset-(--card) ${isActive ? 'bg-severity-success' : 'bg-(--muted)'}`}
                  >
                    <span 
                      className={`block w-4 h-4 rounded-full bg-white transition-transform duration-200 shadow-sm ${isActive ? 'translate-x-[22px]' : 'translate-x-[4px]'}`} 
                    />
                  </button>
                </div>
                
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="font-display font-bold text-(--fg) text-lg">{int.name}</h2>
                    {isActive && <span className="w-2 h-2 rounded-full bg-severity-success animate-pulse shadow-[0_0_10px_var(--glow-success)]" />}
                  </div>
                  <p className="text-sm text-(--muted-fg) leading-relaxed mb-4">{int.desc}</p>
                </div>
                
                <div className="pt-4 border-t border-(--border) flex items-center justify-between">
                  <span className="text-xs font-semibold text-(--muted-fg) bg-(--muted)/40 px-2.5 py-1 rounded-md">{int.cat}</span>
                  {isActive && (
                    <button className="text-xs font-semibold text-(--fg) hover:text-(--primary) transition-colors">Configure</button>
                  )}
                </div>
              </SpotlightCard>
            );
          })}
        </div>

      </div>
  );
}
