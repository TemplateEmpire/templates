/**
 * In-house CSV utilities — Phase 4 B4.
 *
 * Why dep-free: TL grade, CSV is a 100-line state machine, and adding
 * `csv-parser` for one feature inflates the developer's prod bundle by ~20KB and
 * pulls in a transitive Buffer-shim chain that fights with the App Router's
 * Edge build.
 *
 * What this parser supports (the well-formed-CSV happy path):
 *   - UTF-8 bytes (BOM `﻿` stripped on first byte if present)
 *   - LF and CRLF line endings (plus the rare lone CR — treated as LF)
 *   - Quoted fields with embedded commas (`"a,b","c"` → ['a,b', 'c'])
 *   - Escaped double-quotes inside quoted fields (`""` → `"`)
 *   - Trailing newline at end of file (consumed silently)
 *   - Empty cells (`a,,b` → ['a', '', 'b'])
 *   - Empty trailing cell (`a,b,` → ['a', 'b', ''])
 *   - Empty input → empty array (no header row)
 *
 * What this parser does NOT support (admin should clean their CSV first —
 * documented in the developer-facing import UI):
 *   - Multi-line quoted fields with embedded `\n` spanning >2 physical lines
 *   - Non-comma delimiters (semicolon, tab, pipe)
 *   - Custom quote characters
 *
 * Returned shape is `string[][]` — header row at index 0, data rows after.
 * Caller decides what to do with empty rows; this parser does not filter
 * them so a rough row count is preserved for error reporting.
 *
 * CSV formula-injection: see `serialiseCsvCell` for the export-side guard.
 */

const QUOTE = '"';
const COMMA = ',';
const CR = '\r';
const LF = '\n';

/**
 * Parse a UTF-8 CSV string into a 2D array of rows × cells.
 *
 * Treats the first non-empty line as the header row; the caller decides what
 * to do with it. Empty rows in the middle of the file are preserved as
 * `[]` so the caller can report `rowIndex` accurately to the admin.
 */
export function parseCsv(input: string): string[][] {
  if (input.length === 0) return [];

  // Strip UTF-8 BOM if present — Excel writes it by default and a leading
  // `﻿` would otherwise contaminate the first header cell name.
  const source = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < source.length; i++) {
    const ch = source[i];

    if (inQuotes) {
      if (ch === QUOTE) {
        // Lookahead: doubled quote means literal `"` inside the field.
        if (source[i + 1] === QUOTE) {
          cell += QUOTE;
          i++;
          continue;
        }
        inQuotes = false;
        continue;
      }
      cell += ch;
      continue;
    }

    if (ch === QUOTE) {
      inQuotes = true;
      continue;
    }

    if (ch === COMMA) {
      row.push(cell);
      cell = '';
      continue;
    }

    if (ch === CR) {
      // Treat CR / CRLF / LF identically — finalise row.
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      // Skip a following LF so CRLF doesn't emit an extra empty row.
      if (source[i + 1] === LF) i++;
      continue;
    }

    if (ch === LF) {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      continue;
    }

    cell += ch;
  }

  // Trailing cell — only emit a row if the file did not end with a newline
  // AND the row has content. Avoids a phantom empty row at EOF when the
  // file already ended with `\n`.
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows;
}

/**
 * Serialise a single cell for CSV output. Two concerns folded in:
 *
 * 1. **Quoting** — wrap the cell in `"…"` if it contains comma, quote, CR or
 *    LF. Doubled quotes (`"` → `""`) escape embedded quote characters.
 *
 * 2. **Formula-injection guard (P1)** — Excel and Google Sheets execute any
 *    cell whose first character is `=`, `+`, `-`, `@`, `\t` or `\r` as a
 *    formula. A user-supplied name like `=cmd|'/c calc'!A1` is a remote-code
 *    vector. We prefix such cells with a single apostrophe so the spreadsheet
 *    treats the cell as literal text. The apostrophe is hidden from the user
 *    but visible in the raw bytes — a deliberate trade we surface in
 *    docs/import-export.md.
 */
const FORMULA_LEADERS = new Set(['=', '+', '-', '@', '\t', '\r']);

export function serialiseCsvCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  let str = String(value);
  // Formula-injection prefix BEFORE quoting so the apostrophe is part of the
  // quoted cell bytes if quoting kicks in.
  if (str.length > 0 && FORMULA_LEADERS.has(str[0]!)) {
    str = `'${str}`;
  }
  const needsQuoting =
    str.includes(COMMA) ||
    str.includes(QUOTE) ||
    str.includes(LF) ||
    str.includes(CR);
  if (!needsQuoting) return str;
  return `"${str.replace(/"/g, '""')}"`;
}

/**
 * Serialise a row as a CRLF-terminated CSV line. CRLF is the wire format
 * RFC 4180 specifies and is what Excel / Sheets / Numbers all expect.
 */
export function serialiseCsvRow(values: readonly unknown[]): string {
  return values.map(serialiseCsvCell).join(COMMA) + '\r\n';
}
