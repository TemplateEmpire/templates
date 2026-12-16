import type { ActivityEvent } from "@/lib/mock-data";
import { TEAM } from "@/lib/mock-data";
import { Avatar } from "@/components/ui/avatar";
import { formatRelativeDate } from "@/lib/utils";

interface ActivityFeedProps {
  events: ActivityEvent[];
  maxItems?: number;
}

export function ActivityFeed({ events, maxItems = 8 }: ActivityFeedProps) {
  const visible = events.slice(0, maxItems);

  return (
    <div className="flex flex-col divide-y divide-[var(--border-subtle)]">
      {visible.map((event) => {
        const actor = TEAM.find((m) => m.id === event.actorId);
        return (
          <div key={event.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
            {actor && (
              <Avatar
                initials={actor.initials}
                color={actor.avatarColor}
                size="xs"
                title={actor.name}
                className="mt-0.5 shrink-0"
              />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-xs text-[var(--text-secondary)] leading-snug">
                <span className="font-medium text-[var(--text-primary)]">
                  {actor?.name ?? "Someone"}
                </span>{" "}
                {event.message}{" "}
                <span className="text-[var(--brand-accent-text)] font-medium">
                  {event.issueIdentifier}
                </span>
              </p>
              <p className="text-[10px] text-[var(--text-tertiary)] mt-0.5 truncate">
                {event.issueTitle}
              </p>
            </div>
            <time
              className="text-[10px] text-[var(--text-tertiary)] shrink-0"
              dateTime={event.timestamp}
            >
              {formatRelativeDate(event.timestamp)}
            </time>
          </div>
        );
      })}
    </div>
  );
}
