'use client';

/**
 * `JsonTree` — pretty-print + collapsible JSON view (Phase 4 B5).
 *
 * Used as the secondary render mode in the audit-log detail drawer when the
 * `details` jsonb does NOT carry the `from`/`to` shape. Rather than dumping
 * a raw JSON.stringify, this component lets an admin drill into nested
 * structures — useful for `data.exported.filters` or
 * `data.imported.duplicates`-style payloads.
 *
 * Pure client component, no deps. Indent is purely CSS (no measure-and-pad).
 */
import * as React from 'react';

const MAX_DEPTH = 8;

export interface JsonTreeProps {
  value: unknown;
  /** Internal — depth guard. */
  depth?: number;
  /** Initial expansion. Root defaults to expanded; nested defaults to collapsed. */
  initiallyExpanded?: boolean;
}

export function JsonTree(props: JsonTreeProps): React.ReactElement {
  const { value, depth = 0, initiallyExpanded } = props;

  if (depth >= MAX_DEPTH) {
    return <span className="text-muted-foreground italic">…</span>;
  }

  if (value === null) return <Token kind="null">null</Token>;
  if (typeof value === 'string') {
    return <Token kind="string">&quot;{value}&quot;</Token>;
  }
  if (typeof value === 'number') return <Token kind="number">{String(value)}</Token>;
  if (typeof value === 'boolean') return <Token kind="boolean">{String(value)}</Token>;

  if (Array.isArray(value)) {
    return (
      <ContainerNode
        open="["
        close="]"
        emptyLabel="[]"
        size={value.length}
        depth={depth}
        initiallyExpanded={initiallyExpanded ?? depth === 0}
      >
        {value.map((item, i) => (
          <li key={i} className="ml-4 list-none">
            <span className="font-mono text-xs text-muted-foreground mr-1">{i}:</span>
            <JsonTree value={item} depth={depth + 1} />
          </li>
        ))}
      </ContainerNode>
    );
  }

  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>);
    return (
      <ContainerNode
        open="{"
        close="}"
        emptyLabel="{}"
        size={entries.length}
        depth={depth}
        initiallyExpanded={initiallyExpanded ?? depth === 0}
      >
        {entries.map(([key, v]) => (
          <li key={key} className="ml-4 list-none">
            <span className="font-mono text-xs font-medium text-foreground mr-1">{key}:</span>
            <JsonTree value={v} depth={depth + 1} />
          </li>
        ))}
      </ContainerNode>
    );
  }

  // Fallback (functions / symbols / undefined) — shouldn't occur for parsed JSON
  return <Token kind="null">{String(value)}</Token>;
}

interface TokenProps {
  kind: 'string' | 'number' | 'boolean' | 'null';
  children: React.ReactNode;
}

function Token(props: TokenProps): React.ReactElement {
  const cls =
    props.kind === 'string'
      ? 'text-syntax-string'
      : props.kind === 'number'
        ? 'text-syntax-number'
        : props.kind === 'boolean'
          ? 'text-syntax-boolean'
          : 'text-muted-foreground';
  return <span className={`font-mono text-xs ${cls}`}>{props.children}</span>;
}

interface ContainerNodeProps {
  open: string;
  close: string;
  emptyLabel: string;
  size: number;
  depth: number;
  initiallyExpanded: boolean;
  children: React.ReactNode;
}

function ContainerNode(props: ContainerNodeProps): React.ReactElement {
  const [expanded, setExpanded] = React.useState(props.initiallyExpanded);
  if (props.size === 0) {
    return <span className="font-mono text-xs text-muted-foreground">{props.emptyLabel}</span>;
  }
  return (
    <span className="font-mono text-xs">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="text-muted-foreground hover:text-foreground"
        aria-expanded={expanded}
        data-slot="json-tree-toggle"
      >
        {expanded ? '▾' : '▸'} {props.open}
      </button>
      {expanded ? (
        <ul className="my-0">{props.children}</ul>
      ) : (
        <span className="text-muted-foreground"> {props.size} items </span>
      )}
      <span>{props.close}</span>
    </span>
  );
}
