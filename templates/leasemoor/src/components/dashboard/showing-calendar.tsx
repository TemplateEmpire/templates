import { CalendarDays, Clock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { Showing, ShowingStatus } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const STATUS_VARIANTS: Record<ShowingStatus, "success" | "warning" | "muted"> = {
  confirmed: "success",
  pending: "warning",
  cancelled: "muted",
};

const STATUS_LABELS: Record<ShowingStatus, string> = {
  confirmed: "Confirmed",
  pending: "Pending",
  cancelled: "Cancelled",
};

interface ShowingCalendarProps {
  showings: Showing[];
  className?: string;
}

export default function ShowingCalendar({ showings, className }: ShowingCalendarProps) {
  // Group showings by date
  const grouped = showings.reduce<Record<string, Showing[]>>((acc, s) => {
    if (!acc[s.date]) acc[s.date] = [];
    acc[s.date].push(s);
    return acc;
  }, {});

  return (
    <div className={cn("space-y-6", className)}>
      {Object.entries(grouped).map(([date, dayShowings]) => (
        <div key={date}>
          {/* Date header */}
          <div className="flex items-center gap-2 mb-3">
            <CalendarDays size={14} style={{ color: "var(--brand-accent)" }} aria-hidden="true" />
            <h3
              className="text-sm font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              {date}
            </h3>
            <span
              className="text-xs px-2 py-0.5 rounded-full"
              style={{ background: "var(--bg-elevated)", color: "var(--text-secondary)" }}
            >
              {dayShowings.length} showing{dayShowings.length !== 1 ? "s" : ""}
            </span>
          </div>

          {/* Showing cards */}
          <div className="space-y-2 pl-5 border-l" style={{ borderColor: "var(--scrim-white-08)" }}>
            {dayShowings.map((showing) => (
              <article
                key={showing.id}
                className="rounded-xl border p-4 transition-colors hover:border-[var(--scrim-white-14)]"
                style={{
                  background: "var(--bg-surface)",
                  borderColor: "var(--scrim-white-08)",
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="flex items-center gap-1 text-xs font-semibold" style={{ color: "var(--brand-accent-text)" }}>
                        <Clock size={11} aria-hidden="true" />
                        {showing.time}
                      </span>
                      <Badge variant={STATUS_VARIANTS[showing.status]} className="text-[10px] py-0">
                        {STATUS_LABELS[showing.status]}
                      </Badge>
                    </div>

                    <p
                      className="text-sm font-medium leading-snug truncate"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {showing.propertyTitle}
                    </p>
                    <p className="flex items-center gap-1 text-xs mt-0.5 truncate" style={{ color: "var(--text-secondary)" }}>
                      <MapPin size={10} aria-hidden="true" />
                      {showing.propertyAddress}
                    </p>
                  </div>

                  {/* Lead avatar */}
                  <div className="flex items-center gap-2 shrink-0">
                    <Avatar size="sm">
                      <AvatarFallback style={{ background: "var(--bg-elevated)", color: "var(--text-primary)", fontSize: "10px" }}>
                        {showing.leadInitials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="hidden sm:block">
                      <p className="text-xs font-medium leading-none" style={{ color: "var(--text-primary)" }}>
                        {showing.leadName}
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: "var(--text-tertiary)" }}>
                        {showing.agentName}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
