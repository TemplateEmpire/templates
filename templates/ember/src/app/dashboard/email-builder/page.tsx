"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Mail, Smartphone, Monitor, Type, ImageIcon, Columns, MousePointerClick, GripVertical, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/config/site";

const COMPONENTS = [
  { icon: Type, label: "Heading" },
  { icon: Type, label: "Text Block" },
  { icon: ImageIcon, label: "Image" },
  { icon: MousePointerClick, label: "Button" },
  { icon: Columns, label: "Two Column" },
  { icon: Mail, label: "Footer" },
];

const EMAIL_BLOCKS = [
  { type: "header", content: "Your Weekly Marketing Digest" },
  { type: "text", content: "Hi {{first_name}}, here is your weekly roundup of campaign performance and audience growth metrics." },
  { type: "metric", items: [{ label: "Emails Sent", value: "12,847" }, { label: "Open Rate", value: "38.4%" }, { label: "Click Rate", value: "4.2%" }] },
  { type: "button", content: "View Full Report" },
  { type: "text", content: "Your top-performing campaign this week was \"Spring Launch\" with a 52% open rate. Keep up the momentum!" },
  { type: "footer", content: `${SITE_CONFIG.name} Technologies, Inc. · San Francisco, CA · Unsubscribe` },
];

export default function EmailBuilderPage() {
  const [preview, setPreview] = useState<"desktop" | "mobile">("desktop");

  return (
    <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-display font-bold text-(--fg) flex items-center gap-2">
            <Mail size={20} className="text-(--primary)" /> Email Builder
          </h2>
          <p className="text-sm text-(--muted-fg) mt-1">Drag-and-drop email template editor</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm">
            <Eye size={14} /> Preview
          </Button>
          <Button size="sm">Send Test</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Component Palette */}
        <div className="lg:col-span-3">
          <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl p-4 card-shadow-premium">
            <h3 className="text-xs font-bold text-(--muted-fg) uppercase tracking-wider mb-3">Components</h3>
            <div className="space-y-2">
              {COMPONENTS.map((comp) => (
                <div
                  key={comp.label}
                  className="flex items-center gap-3 p-3 rounded-xl bg-(--muted)/50 border border-transparent hover:border-(--border) hover:bg-(--muted) transition-all cursor-grab"
                >
                  <GripVertical size={14} className="text-(--muted-fg)" />
                  <comp.icon size={16} className="text-(--primary)" />
                  <span className="text-sm font-medium text-(--fg)">{comp.label}</span>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </div>

        {/* Canvas */}
        <div className="lg:col-span-6">
          <div className="flex items-center justify-center gap-2 mb-4">
            <button
              type="button"
              onClick={() => setPreview("desktop")}
              aria-label="Desktop preview"
              aria-pressed={preview === "desktop"}
              className={`p-2 rounded-lg transition-colors ${preview === "desktop" ? "bg-(--primary) text-(--primary-fg)" : "text-(--muted-fg) hover:bg-(--muted)"}`}
            >
              <Monitor size={16} />
            </button>
            <button
              type="button"
              onClick={() => setPreview("mobile")}
              aria-label="Mobile preview"
              aria-pressed={preview === "mobile"}
              className={`p-2 rounded-lg transition-colors ${preview === "mobile" ? "bg-(--primary) text-(--primary-fg)" : "text-(--muted-fg) hover:bg-(--muted)"}`}
            >
              <Smartphone size={16} />
            </button>
          </div>
          <div className={`mx-auto transition-all duration-300 ${preview === "mobile" ? "max-w-[375px]" : "max-w-full"}`}>
            {/* Email preview is pinned LIGHT in both themes: a real inbox renders
                the email on a white canvas regardless of the app chrome. The prior
                `dark:bg-(--muted-fg)` used a mid-grey text token AS a surface and
                paired it with `text-(--muted-fg)` ink → ~1:1 contrast (invisible)
                in dark mode. Fixed white surface + dark ink reads in both themes. */}
            <SpotlightCard className="bg-white border border-(--border) rounded-2xl overflow-hidden card-shadow-premium">
              <div className="p-6 space-y-4">
                {EMAIL_BLOCKS.map((block, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="group relative rounded-lg border border-transparent hover:border-(--primary) hover:bg-(--p-ink-100) p-3 transition-all cursor-pointer"
                  >
                    {/* All ink inside the preview uses fixed --p-ink-* primitives
                        (defined once in :root, never remapped for dark mode) so the
                        text stays dark on the pinned-white canvas in BOTH themes. */}
                    {block.type === "header" && (
                      <h2 className="text-2xl font-bold text-(--p-ink-900) font-display">{block.content}</h2>
                    )}
                    {block.type === "text" && (
                      <p className="text-sm text-(--p-ink-700) leading-relaxed">{block.content}</p>
                    )}
                    {block.type === "metric" && (
                      <div className="grid grid-cols-3 gap-3">
                        {block.items?.map((m) => (
                          <div key={m.label} className="text-center p-3 rounded-lg bg-(--p-ink-100)">
                            <p className="text-lg font-bold text-(--p-ink-900)">{m.value}</p>
                            <p className="text-xs text-(--p-ink-600)">{m.label}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    {block.type === "button" && (
                      <div className="text-center">
                        <span className="inline-block px-6 py-3 rounded-lg bg-(--primary) text-(--primary-fg) font-semibold text-sm">{block.content}</span>
                      </div>
                    )}
                    {block.type === "footer" && (
                      <p className="text-xs text-(--p-ink-600) text-center">{block.content}</p>
                    )}
                  </motion.div>
                ))}
              </div>
            </SpotlightCard>
          </div>
        </div>

        {/* Style Inspector */}
        <div className="lg:col-span-3">
          <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl p-4 card-shadow-premium">
            <h3 className="text-xs font-bold text-(--muted-fg) uppercase tracking-wider mb-3">Style Inspector</h3>
            <div className="space-y-4">
              {[
                { label: "Font Size", value: "16px" },
                { label: "Line Height", value: "1.6" },
                { label: "Padding", value: "24px" },
                { label: "Background", value: "Canvas background" },
              ].map((prop) => (
                <div key={prop.label}>
                  <label className="text-xs font-semibold text-(--muted-fg) mb-1 block">{prop.label}</label>
                  <input
                    type="text"
                    aria-label={`${prop.label} value`}
                    defaultValue={prop.value}
                    className="w-full px-3 py-2 bg-(--bg) border border-(--border) rounded-lg text-sm text-(--fg) focus:outline-none focus:ring-1 focus:ring-(--primary)"
                    readOnly
                  />
                </div>
              ))}
            </div>
          </SpotlightCard>
        </div>
      </div>
    </div>
  );
}
