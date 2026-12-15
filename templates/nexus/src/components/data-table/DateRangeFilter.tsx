'use client';

/**
 * `DateRangeFilter` — Phase 4 B3.
 *
 * Type-appropriate filter control for date columns. Renders a calendar icon
 * button in the column header; clicking opens a popover with two native
 * `<input type="date">` controls + Apply / Clear actions. The filter state
 * lives in `query.filters[fromKey]` / `query.filters[toKey]` so it round-trips
 * to the URL via `useDataTableQuery({ syncToUrl, filterKeys })`.
 *
 * Built on `radix-ui`'s Popover primitive (already in `dependencies`). No new
 * deps. Native date inputs avoid bringing in a calendar component at the TL
 * tier; TP+ can swap to react-day-picker without touching the consumer.
 */
import * as React from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import { Calendar, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface DateRangeFilterProps {
  /** Used in aria labels, e.g. "Filter by Created date". */
  label: string;
  fromValue: string;
  toValue: string;
  /** Both `from` and `to` empty when the user clears. */
  onApply: (next: { from: string; to: string }) => void;
}

export function DateRangeFilter(props: DateRangeFilterProps): React.ReactElement {
  const { label, fromValue, toValue, onApply } = props;
  const [open, setOpen] = React.useState(false);
  const isActive = fromValue !== '' || toValue !== '';

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger asChild>
        <button
          type="button"
          aria-label={`Filter by ${label}`}
          // CRITICAL: stop the click from bubbling to the <th> sort handler.
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'inline-flex size-5 items-center justify-center rounded text-muted-foreground',
            'hover:bg-muted hover:text-foreground transition-colors',
            isActive && 'text-primary',
          )}
          data-slot="data-table-date-filter-trigger"
          data-active={isActive ? 'true' : undefined}
        >
          <Calendar className="size-3" />
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={6}
          className="z-50 w-72 rounded-md border bg-popover p-3 text-popover-foreground shadow-md outline-none"
          // Don't propagate clicks inside the popover to the underlying <th>.
          onClick={(e) => e.stopPropagation()}
        >
          {/*
            Mount-keyed by `open` so the draft state inside <DateRangeForm>
            re-initialises from the latest props on each open. This is the
            React 19 idiomatic way to reset local state without setState-in-
            effect: throw the subtree away and let it re-mount.
          */}
          {open ? (
            <DateRangeForm
              key={`${fromValue}|${toValue}`}
              label={label}
              initialFrom={fromValue}
              initialTo={toValue}
              onApply={(next) => {
                onApply(next);
                setOpen(false);
              }}
            />
          ) : null}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

interface DateRangeFormProps {
  label: string;
  initialFrom: string;
  initialTo: string;
  onApply: (next: { from: string; to: string }) => void;
}

function DateRangeForm(props: DateRangeFormProps): React.ReactElement {
  const [from, setFrom] = React.useState(props.initialFrom);
  const [to, setTo] = React.useState(props.initialTo);

  function handleApply(): void {
    if (from && to && from > to) {
      // Defensive: swap rather than reject — the user's intent is obvious.
      props.onApply({ from: to, to: from });
    } else {
      props.onApply({ from, to });
    }
  }

  function handleClear(): void {
    props.onApply({ from: '', to: '' });
  }

  return (
    <>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {props.label} range
        </span>
        <PopoverPrimitive.Close
          aria-label="Close filter"
          className="text-muted-foreground hover:text-foreground"
        >
          <X className="size-3" />
        </PopoverPrimitive.Close>
      </div>
      <div className="space-y-2">
        <label className="block text-xs">
          <span className="text-muted-foreground">From</span>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.currentTarget.value)}
            className="mt-1 w-full rounded-md border border-input bg-transparent px-2 py-1 text-sm"
            data-slot="data-table-date-filter-from"
          />
        </label>
        <label className="block text-xs">
          <span className="text-muted-foreground">To</span>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.currentTarget.value)}
            className="mt-1 w-full rounded-md border border-input bg-transparent px-2 py-1 text-sm"
            data-slot="data-table-date-filter-to"
          />
        </label>
      </div>
      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={handleClear}
          className="rounded-md border border-input px-2 py-1 text-xs text-muted-foreground hover:text-foreground"
          data-slot="data-table-date-filter-clear"
        >
          Clear
        </button>
        <button
          type="button"
          onClick={handleApply}
          className="rounded-md bg-primary px-2 py-1 text-xs font-medium text-primary-foreground hover:bg-primary/90"
          data-slot="data-table-date-filter-apply"
        >
          Apply
        </button>
      </div>
    </>
  );
}
