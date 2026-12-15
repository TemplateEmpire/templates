'use client';

/**
 * `DiffView` — before/after diff renderer for audit-log detail panels (Phase 4 B5).
 *
 * Admin Dashboard's flagship USP. Josh Admin records `(user, action, timestamp)`; Metronic
 * has no audit log. Admin Dashboard surfaces the actual data delta so a developer can answer
 * "what did the admin change?" without diffing JSON in their head.
 *
 * Render strategy:
 * - **Primitives** (string / number / boolean / null) — two stacked rows:
 *   `- old` (red) and `+ new` (green). Strings >200 chars wrap in `<pre>`.
 * - **Arrays** — line-by-line diff keyed by index. Items only present on one
 *   side render as add/remove; items present on both with different values
 *   recurse.
 * - **Objects** — per-key diff. Unchanged keys are omitted (the panel is for
 *   forensics, not full state). Changed keys recurse.
 *
 * Recursion is bounded by `MAX_DEPTH` to defend against pathological cyclic
 * structures (the JSON serializer caller already breaks cycles, but defence in
 * depth costs nothing).
 *
 * No new deps. ~150 lines.
 */
import * as React from 'react';

const MAX_DEPTH = 6;
const STRING_WRAP_THRESHOLD = 200;

export interface DiffViewProps {
  from: unknown;
  to: unknown;
  /** Internal — depth guard. Consumers should not pass this. */
  depth?: number;
  /** Internal — indent level; one rem per level. */
  indent?: number;
}

export function DiffView(props: DiffViewProps): React.ReactElement {
  const { from, to, depth = 0, indent = 0 } = props;

  if (depth >= MAX_DEPTH) {
    return (
      <p className="text-xs text-muted-foreground italic">
        Diff truncated at depth {MAX_DEPTH}.
      </p>
    );
  }

  // Equal values produce nothing — the parent caller should skip them, but
  // when rendered at the root we surface a placeholder so the panel is not
  // mysteriously empty.
  if (deepEqual(from, to)) {
    return (
      <p className="text-xs text-muted-foreground italic">
        No changes recorded.
      </p>
    );
  }

  const fromIsObject = isPlainObject(from);
  const toIsObject = isPlainObject(to);

  if (fromIsObject && toIsObject) {
    return <ObjectDiff from={from} to={to} depth={depth} indent={indent} />;
  }

  const fromIsArray = Array.isArray(from);
  const toIsArray = Array.isArray(to);
  if (fromIsArray && toIsArray) {
    return <ArrayDiff from={from} to={to} depth={depth} indent={indent} />;
  }

  return <PrimitiveDiff from={from} to={to} indent={indent} />;
}

// ─── Primitive (string / number / boolean / null / mixed) ─────────────

function PrimitiveDiff(props: { from: unknown; to: unknown; indent: number }) {
  const fromText = formatPrimitive(props.from);
  const toText = formatPrimitive(props.to);
  const longString =
    (typeof props.from === 'string' && props.from.length > STRING_WRAP_THRESHOLD) ||
    (typeof props.to === 'string' && props.to.length > STRING_WRAP_THRESHOLD);
  const Tag: 'pre' | 'span' = longString ? 'pre' : 'span';
  const padStyle = props.indent > 0 ? { paddingLeft: `${props.indent}rem` } : undefined;

  return (
    <div className="font-mono text-xs space-y-1" style={padStyle} data-slot="diff-primitive">
      <Tag className="block rounded bg-diff-remove px-2 py-1 text-diff-remove-foreground whitespace-pre-wrap break-words">
        <span aria-hidden="true">- </span>
        {fromText}
      </Tag>
      <Tag className="block rounded bg-diff-add px-2 py-1 text-diff-add-foreground whitespace-pre-wrap break-words">
        <span aria-hidden="true">+ </span>
        {toText}
      </Tag>
    </div>
  );
}

// ─── Object diff ────────────────────────────────────────────────────────

function ObjectDiff(props: {
  from: Record<string, unknown>;
  to: Record<string, unknown>;
  depth: number;
  indent: number;
}) {
  const keys = Array.from(new Set([...Object.keys(props.from), ...Object.keys(props.to)])).sort();
  const padStyle = props.indent > 0 ? { paddingLeft: `${props.indent}rem` } : undefined;

  const changed = keys.filter((k) => !deepEqual(props.from[k], props.to[k]));
  if (changed.length === 0) {
    return (
      <p className="text-xs text-muted-foreground italic">No changes recorded.</p>
    );
  }

  return (
    <div className="space-y-2" style={padStyle} data-slot="diff-object">
      {changed.map((key) => {
        const fromHas = Object.prototype.hasOwnProperty.call(props.from, key);
        const toHas = Object.prototype.hasOwnProperty.call(props.to, key);
        return (
          <div key={key} className="space-y-1">
            <div className="font-mono text-xs font-medium text-foreground">{key}</div>
            {!fromHas ? (
              <PrimitiveDiff from={undefined} to={props.to[key]} indent={1} />
            ) : !toHas ? (
              <PrimitiveDiff from={props.from[key]} to={undefined} indent={1} />
            ) : (
              <DiffView
                from={props.from[key]}
                to={props.to[key]}
                depth={props.depth + 1}
                indent={1}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Array diff ─────────────────────────────────────────────────────────

function ArrayDiff(props: {
  from: unknown[];
  to: unknown[];
  depth: number;
  indent: number;
}) {
  const max = Math.max(props.from.length, props.to.length);
  const indices: number[] = [];
  for (let i = 0; i < max; i++) {
    if (!deepEqual(props.from[i], props.to[i])) indices.push(i);
  }
  if (indices.length === 0) {
    return (
      <p className="text-xs text-muted-foreground italic">No changes recorded.</p>
    );
  }
  const padStyle = props.indent > 0 ? { paddingLeft: `${props.indent}rem` } : undefined;
  return (
    <div className="space-y-2" style={padStyle} data-slot="diff-array">
      {indices.map((i) => (
        <div key={i} className="space-y-1">
          <div className="font-mono text-xs font-medium text-foreground">[{i}]</div>
          <DiffView
            from={i < props.from.length ? props.from[i] : undefined}
            to={i < props.to.length ? props.to[i] : undefined}
            depth={props.depth + 1}
            indent={1}
          />
        </div>
      ))}
    </div>
  );
}

// ─── Helpers ────────────────────────────────────────────────────────────

function formatPrimitive(v: unknown): string {
  if (v === undefined) return '(absent)';
  if (v === null) return 'null';
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  // Object / array passed to the primitive renderer — shouldn't normally
  // happen but provide a safe fallback rather than throwing.
  try {
    return JSON.stringify(v);
  } catch {
    return '[unserialisable]';
  }
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  if (v === null || typeof v !== 'object') return false;
  if (Array.isArray(v)) return false;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') {
    return false;
  }
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }
  const ao = a as Record<string, unknown>;
  const bo = b as Record<string, unknown>;
  const keysA = Object.keys(ao);
  const keysB = Object.keys(bo);
  if (keysA.length !== keysB.length) return false;
  for (const k of keysA) {
    if (!Object.prototype.hasOwnProperty.call(bo, k)) return false;
    if (!deepEqual(ao[k], bo[k])) return false;
  }
  return true;
}

/** Heuristic that the diff renderer uses to decide whether to show diff vs tree. */
export function isDiffShape(details: unknown): details is { from: unknown; to: unknown } {
  return (
    isPlainObject(details) &&
    Object.prototype.hasOwnProperty.call(details, 'from') &&
    Object.prototype.hasOwnProperty.call(details, 'to')
  );
}
