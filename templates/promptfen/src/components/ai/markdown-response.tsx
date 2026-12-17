import type { ReactNode } from 'react';

type MarkdownBlock =
  | { type: 'code'; code: string; language: string }
  | { type: 'heading'; level: 2 | 3; text: string }
  | { type: 'ordered-list'; items: string[] }
  | { type: 'paragraph'; text: string }
  | { type: 'unordered-list'; items: string[] };

export function MarkdownResponse({ content }: { content: string }) {
  const blocks = parseMarkdown(content);

  return (
    <div className="space-y-3 text-sm leading-relaxed">
      {blocks.map((block, index) => {
        if (block.type === 'heading') {
          const Heading = block.level === 2 ? 'h2' : 'h3';
          return (
            <Heading key={`${block.type}-${index}`} className="font-display text-base font-semibold text-foreground">
              {renderInline(block.text)}
            </Heading>
          );
        }
        if (block.type === 'ordered-list') {
          return (
            <ol key={`${block.type}-${index}`} className="list-decimal space-y-1 pl-5">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{renderInline(item)}</li>
              ))}
            </ol>
          );
        }
        if (block.type === 'unordered-list') {
          return (
            <ul key={`${block.type}-${index}`} className="list-disc space-y-1 pl-5">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{renderInline(item)}</li>
              ))}
            </ul>
          );
        }
        if (block.type === 'code') {
          return (
            <div key={`${block.type}-${index}`} className="overflow-hidden rounded-lg border border-border bg-muted/40">
              <div className="flex items-center justify-between border-b border-border px-3 py-2 text-xs uppercase tracking-wide text-muted-foreground">
                <span>{block.language || 'text'}</span>
                <span>code</span>
              </div>
              <pre className="overflow-x-auto p-3 text-xs leading-relaxed">
                <code className={block.language ? `language-${block.language}` : undefined}>
                  {renderCode(block.code)}
                </code>
              </pre>
            </div>
          );
        }
        return (
          <p key={`${block.type}-${index}`} className="text-foreground/90">
            {renderInline(block.text)}
          </p>
        );
      })}
    </div>
  );
}

function parseMarkdown(content: string): MarkdownBlock[] {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: MarkdownBlock[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index] ?? '';
    const trimmed = line.trim();
    if (!trimmed) {
      index += 1;
      continue;
    }

    const fence = trimmed.match(/^```(.*)$/);
    if (fence) {
      const language = (fence[1] ?? '').trim().split(/\s+/)[0] ?? '';
      const codeLines: string[] = [];
      index += 1;
      while (index < lines.length && (lines[index] ?? '').trim() !== '```') {
        codeLines.push(lines[index] ?? '');
        index += 1;
      }
      blocks.push({ type: 'code', language, code: codeLines.join('\n') });
      index += 1;
      continue;
    }

    const heading = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      const marker = heading[1] ?? '###';
      blocks.push({ type: 'heading', level: marker.length <= 2 ? 2 : 3, text: heading[2] ?? '' });
      index += 1;
      continue;
    }

    const ordered = trimmed.match(/^\d+\.\s+(.+)$/);
    if (ordered) {
      const items: string[] = [];
      while (index < lines.length) {
        const match = (lines[index] ?? '').trim().match(/^\d+\.\s+(.+)$/);
        if (!match) break;
        items.push(match[1] ?? '');
        index += 1;
      }
      blocks.push({ type: 'ordered-list', items });
      continue;
    }

    const unordered = trimmed.match(/^[-*]\s+(.+)$/);
    if (unordered) {
      const items: string[] = [];
      while (index < lines.length) {
        const match = (lines[index] ?? '').trim().match(/^[-*]\s+(.+)$/);
        if (!match) break;
        items.push(match[1] ?? '');
        index += 1;
      }
      blocks.push({ type: 'unordered-list', items });
      continue;
    }

    const paragraph: string[] = [];
    while (index < lines.length) {
      const current = lines[index] ?? '';
      const currentTrimmed = current.trim();
      // Always take at least one line, so odd input can never loop forever.
      if (!currentTrimmed || paragraph.length > 0 && ( currentTrimmed.startsWith('```') || /^#{1,6}\s+/.test(currentTrimmed) || /^\d+\.\s+/.test(currentTrimmed) || /^[-*]\s+/.test(currentTrimmed))) {
        break;
      }
      paragraph.push(currentTrimmed);
      index += 1;
    }
    blocks.push({ type: 'paragraph', text: paragraph.join(' ') });
  }

  return blocks;
}

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map((part, index) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={`${part}-${index}`} className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={`${part}-${index}`}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function renderCode(code: string): ReactNode[] {
  const tokenPattern = /(\/\/.*|"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|`(?:\\.|[^`])*`|\b(?:async|await|const|function|import|return|type|let|if|else|for|while|class|new|true|false|null|undefined)\b|\b\d+(?:\.\d+)?\b)/g;
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenPattern.exec(code)) !== null) {
    if (match.index > cursor) {
      nodes.push(code.slice(cursor, match.index));
    }
    const token = match[0];
    nodes.push(
      <span key={`${token}-${match.index}`} className={codeTokenClass(token)}>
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

function codeTokenClass(token: string): string {
  if (token.startsWith('//')) return 'text-muted-foreground';
  if (token.startsWith('"') || token.startsWith("'") || token.startsWith('`')) return 'text-secondary';
  if (/^\d/.test(token)) return 'text-primary';
  return 'text-accent';
}
