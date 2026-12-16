import { MapPin, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface MapPlaceholderProps {
  className?: string;
  showUpgradePrompt?: boolean;
}

export default function MapPlaceholder({ className, showUpgradePrompt = false }: MapPlaceholderProps) {
  return (
    <div
      className={`relative rounded-2xl border overflow-hidden ${className ?? ""}`}
      style={{
        background: "var(--bg-surface)",
        borderColor: "var(--scrim-white-08)",
        minHeight: "320px",
      }}
      role="region"
      aria-label="Property portfolio map"
    >
      {/* Grid pattern — street grid aesthetic */}
      <div className="absolute inset-0" aria-hidden="true">
        {/* Street grid lines */}
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(var(--brand-secondary) 1.5px, transparent 1.5px), linear-gradient(90deg, var(--brand-secondary) 1.5px, transparent 1.5px)",
            backgroundSize: "48px 48px",
          }}
        />
        {/* Cross-streets — diagonal offset blocks */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(45deg, var(--brand-secondary) 1px, transparent 1px)",
            backgroundSize: "96px 96px",
          }}
        />

        {/* Faux-district blocks */}
        <div
          className="absolute top-[15%] left-[10%] w-24 h-16 rounded-sm opacity-10"
          style={{ background: "var(--brand-secondary)" }}
        />
        <div
          className="absolute top-[30%] left-[35%] w-32 h-20 rounded-sm opacity-10"
          style={{ background: "var(--brand-secondary)" }}
        />
        <div
          className="absolute top-[20%] right-[15%] w-20 h-24 rounded-sm opacity-10"
          style={{ background: "var(--brand-secondary)" }}
        />
        <div
          className="absolute bottom-[25%] left-[20%] w-28 h-14 rounded-sm opacity-10"
          style={{ background: "var(--brand-secondary)" }}
        />
        <div
          className="absolute bottom-[20%] right-[25%] w-24 h-20 rounded-sm opacity-10"
          style={{ background: "var(--brand-secondary)" }}
        />

        {/* Property pin markers */}
        {[
          { top: "28%", left: "18%", color: "var(--brand-accent)" },
          { top: "45%", left: "42%", color: "var(--brand-accent)" },
          { top: "22%", right: "22%", color: "var(--status-pending-text)" },
          { bottom: "35%", left: "30%", color: "var(--status-active-text)" },
          { bottom: "28%", right: "18%", color: "var(--brand-accent)" },
        ].map((pin, i) => (
          <div
            key={i}
            className="absolute flex flex-col items-center"
            style={{ top: pin.top, left: pin.left, right: (pin as { right?: string }).right, bottom: (pin as { bottom?: string }).bottom }}
            aria-hidden="true"
          >
            <div
              className="h-6 w-6 rounded-full flex items-center justify-center shadow-lg"
              style={{ background: pin.color, color: "var(--on-accent)" }}
            >
              <MapPin size={12} fill="currentColor" stroke="none" />
            </div>
            <div
              className="w-0.5 h-2"
              style={{ background: pin.color }}
            />
          </div>
        ))}
      </div>

      {/* Upgrade overlay */}
      {showUpgradePrompt && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{ background: "var(--surface-scrim-70)", backdropFilter: "blur(4px)" }}
        >
          <div
            className="rounded-2xl border p-8 text-center max-w-xs"
            style={{
              background: "var(--bg-surface)",
              borderColor: "var(--scrim-white-10)",
              boxShadow: "0 16px 40px var(--scrim-black-40)",
            }}
          >
            <div
              className="h-12 w-12 rounded-xl flex items-center justify-center mx-auto mb-4"
              style={{ background: "var(--bg-elevated)", color: "var(--brand-accent)" }}
            >
              <Lock size={20} />
            </div>
            <h3 className="text-sm font-semibold mb-2" style={{ color: "var(--text-primary)" }}>
              Map view is a Pro feature
            </h3>
            <p className="text-xs mb-5 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              Upgrade to Professional to visualise all your listings geographically and share map links with buyers.
            </p>
            <Link href="/pricing/">
              <Button size="sm" className="w-full">
                Upgrade to Pro
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Map label */}
      {!showUpgradePrompt && (
        <div className="absolute bottom-3 left-3">
          <div
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium"
            style={{ background: "var(--bg-elevated)", color: "var(--text-secondary)", border: "1px solid var(--scrim-white-08)" }}
          >
            <MapPin size={11} style={{ color: "var(--brand-accent)" }} />
            San Francisco, CA
          </div>
        </div>
      )}
    </div>
  );
}
