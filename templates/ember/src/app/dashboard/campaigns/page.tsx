"use client";

import { SpotlightCard } from "@/components/ui/spotlight-card";
import { PipelineCanvas } from "@/components/ui/pipeline-canvas";
import { Workflow, Plus, Play, Pause, AlertCircle, ArrowRight } from "lucide-react";

const PIPELINES = [
  { id: 1, name: "Win-Back Churned Users", status: "Active", metrics: "12% Conv", steps: 4, type: "Retention" },
  { id: 2, name: "SaaS Onboarding Flow", status: "Active", metrics: "42% Open", steps: 8, type: "Onboarding" },
  { id: 3, name: "Q1 Webinar Invite", status: "Paused", metrics: "N/A", steps: 2, type: "Outbound" },
];

export default function CampaignsPage() {
  return (
      <div className="space-y-6 md:space-y-8 animate-in fade-in zoom-in-95 duration-500">
        
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
           <div>
             <p className="text-(--muted-fg) text-sm font-medium">Build, schedule, and analyse email campaigns and automation flows</p>
           </div>
          <button className="flex items-center justify-center gap-2 px-5 py-2.5 bg-(--fg) text-(--bg) text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity">
            <Plus size={16} /> New Campaign
          </button>
        </div>

        {/* AI Insight Bar */}
        <SpotlightCard className="bg-(--primary)/5 border border-(--primary)/20 rounded-xl p-4 flex items-start gap-4">
          <div className="w-8 h-8 rounded-lg bg-(--primary)/10 text-(--primary) flex items-center justify-center shrink-0">
            <AlertCircle size={18} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-(--fg) mb-1 font-display">Intelligence Suggestion</h2>
            <p className="text-sm text-(--muted-fg)">Your &ldquo;SaaS Onboarding Flow&rdquo; has a high un-open rate on Step 3 (Technical Setup). We suggest A/B testing a simplified subject line.</p>
          </div>
        </SpotlightCard>

        {/* Deep Flow Canvas */}
        <div className="w-full">
          <PipelineCanvas />
        </div>

        {/* Pipelines List */}
        <div className="grid grid-cols-1 gap-4">
          {PIPELINES.map((pipe) => (
            <SpotlightCard key={pipe.id} className="bg-(--card) border border-(--border) rounded-2xl p-5 card-shadow hover:card-shadow-premium transition-all duration-300">
              <div className="flex flex-col md:flex-row md:items-center gap-6 justify-between">
                
                {/* Info block */}
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${pipe.status === 'Active' ? 'bg-severity-success/10 text-severity-success' : 'bg-(--muted) text-(--muted-fg)'}`}>
                    <Workflow size={20} />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-(--fg) text-lg flex items-center gap-2">
                      {pipe.name}
                      {pipe.status === "Active" && <span className="w-2 h-2 rounded-full bg-severity-success animate-pulse" />}
                    </h3>
                    <div className="flex items-center gap-2 text-sm mt-1">
                      <span className="text-(--muted-fg)">{pipe.type}</span>
                      <span className="w-1 h-1 rounded-full bg-(--muted-fg)" />
                      <span className="text-(--muted-fg)">{pipe.steps} Steps</span>
                    </div>
                  </div>
                </div>

                {/* Metrics & Actions */}
                <div className="flex items-center gap-6 justify-between md:justify-end border-t border-(--border) md:border-t-0 pt-4 md:pt-0">
                  <div className="text-right">
                    <p className="text-xs font-semibold text-(--muted-fg) uppercase tracking-wider mb-1">Performance</p>
                    <p className="text-sm font-bold text-(--fg)">{pipe.metrics}</p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={pipe.status === "Active" ? `Pause ${pipe.name}` : `Resume ${pipe.name}`}
                      className="w-9 h-9 flex items-center justify-center rounded-lg border border-(--border) text-(--muted-fg) hover:text-(--fg) hover:bg-(--muted) transition-colors"
                    >
                      {pipe.status === "Active" ? <Pause size={16} /> : <Play size={16} />}
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-(--muted)/50 text-(--fg) text-sm font-medium rounded-lg hover:bg-(--muted) border border-transparent hover:border-(--border) transition-all">
                      Builder <ArrowRight size={16} />
                    </button>
                  </div>
                </div>

              </div>
            </SpotlightCard>
          ))}
        </div>

      </div>
  );
}
