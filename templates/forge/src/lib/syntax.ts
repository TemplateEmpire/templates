/**
 * Tiny regex-based syntax highlighter.
 *
 * Not a full parser — this is a deliberately lightweight tokeniser that
 * covers the common shapes used in the kit's rendered code samples
 * (bash install commands, TS/Python/Go/Rust SDK stubs, JSON responses).
 * It returns an array of `{ kind, text }` segments the caller can paint
 * with CSS classes.
 *
 * Why not Shiki or Prism: the kit is a static export and its code blocks
 * are short. Pulling in a full-feature tokeniser would add ~150 KB to the
 * client bundle for a handful of snippets. This file is ~1.5 KB and runs
 * synchronously in React.
 */

export type Token = { kind: TokenKind; text: string };
export type TokenKind = "plain" | "keyword" | "string" | "number" | "comment" | "func" | "property" | "operator" | "punctuation";

export type SyntaxLanguage = "bash" | "typescript" | "javascript" | "tsx" | "python" | "go" | "rust" | "json";

const KEYWORDS: Record<SyntaxLanguage, ReadonlyArray<string>> = {
  bash: ["export", "if", "then", "fi", "for", "do", "done", "while", "npx", "pnpm", "npm", "yarn", "bun"],
  typescript: [
    "import",
    "from",
    "export",
    "const",
    "let",
    "var",
    "function",
    "return",
    "await",
    "async",
    "if",
    "else",
    "new",
    "class",
    "interface",
    "type",
    "extends",
    "implements",
    "public",
    "private",
    "protected",
    "readonly",
    "as",
    "enum",
    "true",
    "false",
    "null",
    "undefined",
    "void",
    "never",
    "this",
  ],
  javascript: [
    "import",
    "from",
    "export",
    "const",
    "let",
    "var",
    "function",
    "return",
    "await",
    "async",
    "if",
    "else",
    "new",
    "class",
    "extends",
    "true",
    "false",
    "null",
    "undefined",
    "this",
  ],
  tsx: [
    "import",
    "from",
    "export",
    "const",
    "let",
    "var",
    "function",
    "return",
    "await",
    "async",
    "if",
    "else",
    "new",
    "class",
    "interface",
    "type",
    "extends",
    "implements",
    "as",
    "true",
    "false",
    "null",
    "undefined",
    "this",
  ],
  python: [
    "import",
    "from",
    "def",
    "class",
    "return",
    "if",
    "elif",
    "else",
    "for",
    "while",
    "in",
    "not",
    "and",
    "or",
    "is",
    "None",
    "True",
    "False",
    "as",
    "with",
    "try",
    "except",
    "finally",
    "raise",
    "lambda",
    "pass",
    "yield",
    "async",
    "await",
  ],
  go: [
    "package",
    "import",
    "func",
    "return",
    "if",
    "else",
    "for",
    "range",
    "type",
    "struct",
    "interface",
    "var",
    "const",
    "map",
    "chan",
    "go",
    "defer",
    "switch",
    "case",
    "default",
    "break",
    "continue",
    "select",
    "nil",
    "true",
    "false",
  ],
  rust: [
    "use",
    "fn",
    "let",
    "mut",
    "pub",
    "crate",
    "mod",
    "struct",
    "enum",
    "impl",
    "trait",
    "self",
    "Self",
    "match",
    "if",
    "else",
    "for",
    "while",
    "loop",
    "return",
    "async",
    "await",
    "move",
    "where",
    "as",
    "true",
    "false",
  ],
  json: ["true", "false", "null"],
};

const STRING_RE = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\$]|\\.|\$\{[^}]*\})*`/g;
const COMMENT_RE = /\/\/.*$|#.*$|\/\*[\s\S]*?\*\//gm;
const NUMBER_RE = /\b\d+(?:\.\d+)?\b/g;

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function tokenise(code: string, language: SyntaxLanguage): Token[] {
  // Two-pass: first extract "protected" regions (strings + comments) so
  // their contents aren't further tokenised as keywords; second pass
  // tokenises everything else.
  const protectedRanges: Array<{
    start: number;
    end: number;
    kind: TokenKind;
  }> = [];

  for (const match of code.matchAll(STRING_RE)) {
    if (match.index === undefined) continue;
    protectedRanges.push({
      start: match.index,
      end: match.index + match[0].length,
      kind: "string",
    });
  }
  for (const match of code.matchAll(COMMENT_RE)) {
    if (match.index === undefined) continue;
    // Don't double-cover if inside a string.
    if (protectedRanges.some((r) => match.index! >= r.start && match.index! < r.end)) continue;
    protectedRanges.push({
      start: match.index,
      end: match.index + match[0].length,
      kind: "comment",
    });
  }
  protectedRanges.sort((a, b) => a.start - b.start);

  const tokens: Token[] = [];
  let cursor = 0;

  function tokeniseUnprotected(slice: string): void {
    if (!slice) return;
    const kw = KEYWORDS[language];
    const kwRe = kw.length > 0 ? new RegExp(`\\b(${kw.map(escapeRe).join("|")})\\b`, "g") : null;

    // Combine keyword + number matches across the slice.
    type Match = { start: number; end: number; kind: TokenKind; text: string };
    const matches: Match[] = [];
    if (kwRe) {
      for (const m of slice.matchAll(kwRe)) {
        if (m.index === undefined) continue;
        matches.push({
          start: m.index,
          end: m.index + m[0].length,
          kind: "keyword",
          text: m[0],
        });
      }
    }
    for (const m of slice.matchAll(NUMBER_RE)) {
      if (m.index === undefined) continue;
      matches.push({
        start: m.index,
        end: m.index + m[0].length,
        kind: "number",
        text: m[0],
      });
    }
    matches.sort((a, b) => a.start - b.start);

    let inner = 0;
    for (const m of matches) {
      if (m.start < inner) continue; // overlap — skip
      if (m.start > inner) tokens.push({ kind: "plain", text: slice.slice(inner, m.start) });
      tokens.push({ kind: m.kind, text: m.text });
      inner = m.end;
    }
    if (inner < slice.length) tokens.push({ kind: "plain", text: slice.slice(inner) });
  }

  for (const range of protectedRanges) {
    if (range.start > cursor) tokeniseUnprotected(code.slice(cursor, range.start));
    tokens.push({ kind: range.kind, text: code.slice(range.start, range.end) });
    cursor = range.end;
  }
  if (cursor < code.length) tokeniseUnprotected(code.slice(cursor));

  return tokens;
}

/** Map a caller-supplied language string to a supported SyntaxLanguage. */
export function resolveLanguage(raw: string): SyntaxLanguage {
  const l = raw.toLowerCase().trim();
  if (l === "ts" || l === "typescript") return "typescript";
  if (l === "tsx") return "tsx";
  if (l === "js" || l === "javascript") return "javascript";
  if (l === "py" || l === "python") return "python";
  if (l === "go" || l === "golang") return "go";
  if (l === "rs" || l === "rust") return "rust";
  if (l === "json") return "json";
  return "bash";
}
