'use client';

/**
 * `ActionFilter` — multi-select pill for the audit-log toolbar (Phase 4 B5).
 *
 * Groups action slugs by their first dot-separator segment (User / Data /
 * Auth / Operations / etc.) so a long list stays scannable. Built on
 * `radix-ui`'s Popover primitive (already in dependencies — no new deps).
 *
 * Selected slugs round-trip through `query.filters.actions` as a comma-
 * separated list. The component receives + emits a `string[]` and leaves
 * URL serialisation to the consumer.
 */
import * as React from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import { Check, ChevronDown, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface ActionFilterProps {
  /** Full list of available action slugs. */
  options: string[];
  /** Currently-selected slugs. */
  value: string[];
  onChange: (next: string[]) => void;
}

interface ActionGroup {
  label: string;
  options: string[];
}

function groupActions(actions: string[]): ActionGroup[] {
  const groups = new Map<string, string[]>();
  for (const slug of actions) {
    const dot = slug.indexOf('.');
    const cat = dot >= 0 ? slug.slice(0, dot) : 'other';
    let bucket = groups.get(cat);
    if (!bucket) {
      bucket = [];
      groups.set(cat, bucket);
    }
    bucket.push(slug);
  }
  // Sort categories alphabetically; sort each group's options.
  return Array.from(groups.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, options]) => ({
      label: label.charAt(0).toUpperCase() + label.slice(1),
      options: options.sort(),
    }));
}

export function ActionFilter(props: ActionFilterProps): React.ReactElement {
  const { options, value, onChange } = props;
  const [open, setOpen] = React.useState(false);

  const groups = React.useMemo(() => groupActions(options), [options]);
  const selectedSet = React.useMemo(() => new Set(value), [value]);

  function toggle(slug: string): void {
    const next = new Set(selectedSet);
    if (next.has(slug)) next.delete(slug);
    else next.add(slug);
    onChange(Array.from(next).sort());
  }

  function clear(): void {
    onChange([]);
  }

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(
            'gap-1',
            value.length > 0 && 'border-primary text-primary',
          )}
          aria-label="Filter by action"
          data-slot="audit-action-filter-trigger"
        >
          Action
          {value.length > 0 ? (
            <span className="ml-1 rounded bg-primary/10 px-1 text-[10px] font-medium text-primary">
              {value.length}
            </span>
          ) : null}
          <ChevronDown className="size-3" />
        </Button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={6}
          className="z-50 w-72 max-h-96 overflow-y-auto rounded-md border bg-popover p-2 text-popover-foreground shadow-md outline-none"
        >
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {value.length} selected
            </span>
            <button
              type="button"
              onClick={clear}
              disabled={value.length === 0}
              className="text-xs text-muted-foreground hover:text-foreground disabled:opacity-40"
            >
              Clear
            </button>
          </div>
          {groups.length === 0 ? (
            <p className="px-2 py-3 text-xs text-muted-foreground">
              No actions recorded yet.
            </p>
          ) : (
            groups.map((group) => (
              <div key={group.label} className="mb-2">
                <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {group.label}
                </div>
                <ul className="space-y-0.5">
                  {group.options.map((slug) => {
                    const checked = selectedSet.has(slug);
                    return (
                      <li key={slug}>
                        <button
                          type="button"
                          onClick={() => toggle(slug)}
                          className={cn(
                            'flex w-full items-center justify-between rounded px-2 py-1 text-left font-mono text-xs',
                            checked ? 'bg-muted text-foreground' : 'hover:bg-muted/60',
                          )}
                          data-slot="audit-action-filter-option"
                          data-checked={checked ? 'true' : undefined}
                        >
                          <span className="truncate">{slug}</span>
                          {checked ? <Check className="size-3 text-primary" /> : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
          <div className="mt-1 flex items-center justify-end border-t border-border pt-2">
            <PopoverPrimitive.Close asChild>
              <button
                type="button"
                className="rounded-md bg-primary px-2 py-1 text-xs font-medium text-primary-foreground hover:bg-primary/90"
              >
                Done
              </button>
            </PopoverPrimitive.Close>
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

/** Compact pill that displays the current selection and lets the admin remove a slug. */
export function ActionFilterPills(props: {
  value: string[];
  onRemove: (slug: string) => void;
}): React.ReactElement | null {
  if (props.value.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-1">
      {props.value.map((slug) => (
        <span
          key={slug}
          className="inline-flex items-center gap-1 rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px]"
        >
          {slug}
          <button
            type="button"
            onClick={() => props.onRemove(slug)}
            aria-label={`Remove ${slug}`}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
    </div>
  );
}
