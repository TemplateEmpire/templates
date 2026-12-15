import type { ReactNode } from 'react';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function stripInlineMarkdown(value: string): string {
  return value
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_~]/g, '');
}

function renderInline(value: string): string {
  return stripInlineMarkdown(value);
}

function renderHeading(block: string, key: string): ReactNode | null {
  const match = /^(#{1,6})\s+(.+)$/.exec(block);
  if (!match) return null;
  const level = match[1]!.length;
  const text = stripInlineMarkdown(match[2]!.trim());
  const id = slugify(text);
  const className = 'scroll-mt-24 font-display font-semibold text-foreground';

  if (level === 1) {
    return <h2 key={key} id={id} className={`${className} text-2xl`}>{text}</h2>;
  }
  if (level === 2) {
    return <h2 key={key} id={id} className={`${className} text-2xl`}>{text}</h2>;
  }
  if (level === 3) {
    return <h3 key={key} id={id} className={`${className} text-xl`}>{text}</h3>;
  }
  return <h4 key={key} id={id} className={`${className} text-lg`}>{text}</h4>;
}

function renderList(block: string, key: string): ReactNode | null {
  const lines = block.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (!lines.every((line) => /^[-*]\s+/.test(line))) return null;
  return (
    <ul key={key} className="ml-5 list-disc space-y-2 text-base leading-7 text-muted-foreground">
      {lines.map((line) => (
        <li key={line}>{renderInline(line.replace(/^[-*]\s+/, ''))}</li>
      ))}
    </ul>
  );
}

function renderBlockquote(block: string, key: string): ReactNode | null {
  const lines = block.split(/\r?\n/).map((line) => line.trim());
  if (!lines.every((line) => line.startsWith('>'))) return null;
  return (
    <blockquote key={key} className="border-l-4 border-primary/70 pl-4 text-base leading-7 text-foreground">
      {lines.map((line) => line.replace(/^>\s?/, '')).join(' ')}
    </blockquote>
  );
}

function renderCodeBlock(block: string, key: string): ReactNode | null {
  if (!block.startsWith('```') || !block.endsWith('```')) return null;
  const opening = block.match(/^```([a-zA-Z0-9_-]*)/);
  const language = opening?.[1] ?? '';
  const code = block.replace(/^```[a-zA-Z0-9_-]*\n?/, '').replace(/```$/, '').trim();
  return (
    <pre key={key} className="overflow-x-auto rounded-lg border bg-muted p-4 text-sm">
      <code className={language ? `language-${language}` : undefined}>
        {renderHighlightedCode(code)}
      </code>
    </pre>
  );
}

function renderHighlightedCode(code: string): ReactNode[] {
  const tokenPattern = /(\/\/.*|"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|`(?:\\.|[^`])*`|\b(?:async|await|const|let|var|function|return|import|export|type|interface|if|else|for|while|class|new|true|false|null|undefined)\b|\b\d+(?:\.\d+)?\b)/g;
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenPattern.exec(code)) !== null) {
    if (match.index > cursor) {
      nodes.push(code.slice(cursor, match.index));
    }
    const token = match[0];
    const kind = codeTokenKind(token);
    nodes.push(
      <span key={`${kind}-${match.index}-${token}`} className={codeTokenClass(kind)} data-token={kind}>
        {token}
      </span>,
    );
    cursor = match.index + token.length;
  }

  if (cursor < code.length) {
    nodes.push(code.slice(cursor));
  }

  return nodes;
}

type CodeTokenKind = 'comment' | 'keyword' | 'number' | 'string';

function codeTokenKind(token: string): CodeTokenKind {
  if (token.startsWith('//')) return 'comment';
  if (token.startsWith('"') || token.startsWith("'") || token.startsWith('`')) return 'string';
  if (/^\d/.test(token)) return 'number';
  return 'keyword';
}

function codeTokenClass(kind: CodeTokenKind): string {
  if (kind === 'comment') return 'text-muted-foreground';
  if (kind === 'string') return 'text-secondary';
  if (kind === 'number') return 'text-primary';
  return 'text-accent';
}

export function MarkdownRenderer({ markdown }: { markdown: string }): React.ReactElement {
  const blocks = markdown
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6">
      {blocks.map((block, index) => {
        const key = `${index}-${block.slice(0, 24)}`;
        return renderCodeBlock(block, key)
          ?? renderHeading(block, key)
          ?? renderList(block, key)
          ?? renderBlockquote(block, key)
          ?? (
            <p key={key} className="text-base leading-8 text-muted-foreground">
              {renderInline(block)}
            </p>
          );
      })}
    </div>
  );
}
