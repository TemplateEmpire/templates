// @vitest-environment node
/**
 * Unit tests for the in-house CSV parser + serialiser (Phase 4 B4).
 *
 * Covers the well-formed-CSV happy path and the formula-injection guard.
 * Limitations (multi-line quoted fields with embedded LF spanning >2 lines,
 * non-comma delimiters) are NOT tested because they're documented as
 * unsupported.
 */
import { describe, it, expect } from 'vitest';
import { parseCsv, serialiseCsvCell, serialiseCsvRow } from '@/lib/import-export/csv';

describe('parseCsv', () => {
  it('parses a simple header + two data rows', () => {
    const input = 'name,email,role\nAlice,a@x.com,admin\nBob,b@x.com,viewer\n';
    expect(parseCsv(input)).toEqual([
      ['name', 'email', 'role'],
      ['Alice', 'a@x.com', 'admin'],
      ['Bob', 'b@x.com', 'viewer'],
    ]);
  });

  it('strips a leading UTF-8 BOM', () => {
    const input = '\uFEFFname,email\nAlice,a@x.com\n';
    expect(parseCsv(input)).toEqual([
      ['name', 'email'],
      ['Alice', 'a@x.com'],
    ]);
  });

  it('handles CRLF line endings without emitting empty rows', () => {
    const input = 'a,b\r\n1,2\r\n3,4\r\n';
    expect(parseCsv(input)).toEqual([
      ['a', 'b'],
      ['1', '2'],
      ['3', '4'],
    ]);
  });

  it('parses quoted fields with embedded commas and escaped quotes', () => {
    const input = 'name,quote\n"Doe, Jane","She said ""hi"""\n';
    expect(parseCsv(input)).toEqual([
      ['name', 'quote'],
      ['Doe, Jane', 'She said "hi"'],
    ]);
  });

  it('preserves empty cells and trailing empty cell', () => {
    const input = 'a,b,c\n1,,3\n4,5,\n';
    expect(parseCsv(input)).toEqual([
      ['a', 'b', 'c'],
      ['1', '', '3'],
      ['4', '5', ''],
    ]);
  });

  it('does not require trailing newline', () => {
    const input = 'a,b\n1,2';
    expect(parseCsv(input)).toEqual([
      ['a', 'b'],
      ['1', '2'],
    ]);
  });

  it('returns empty array for empty input', () => {
    expect(parseCsv('')).toEqual([]);
  });
});

describe('serialiseCsvCell', () => {
  it('returns plain values unchanged', () => {
    expect(serialiseCsvCell('Alice')).toBe('Alice');
    expect(serialiseCsvCell(42)).toBe('42');
  });

  it('returns empty string for null / undefined', () => {
    expect(serialiseCsvCell(null)).toBe('');
    expect(serialiseCsvCell(undefined)).toBe('');
  });

  it('quotes values with commas / quotes / newlines', () => {
    expect(serialiseCsvCell('a,b')).toBe('"a,b"');
    expect(serialiseCsvCell('she said "hi"')).toBe('"she said ""hi"""');
    expect(serialiseCsvCell('line1\nline2')).toBe('"line1\nline2"');
  });

  it('prefixes formula-leading characters with apostrophe (injection guard)', () => {
    // P1 risk: cells like =cmd|'/c calc'!A1 are executed by Excel as formulas.
    // The apostrophe forces literal-text interpretation.
    expect(serialiseCsvCell('=SUM(A1:A2)')).toBe(`'=SUM(A1:A2)`);
    expect(serialiseCsvCell('+1234')).toBe(`'+1234`);
    expect(serialiseCsvCell('-1234')).toBe(`'-1234`);
    expect(serialiseCsvCell('@example')).toBe(`'@example`);
    // Leading tab/CR is also a formula-leader. The tab character isn't a CSV
    // structural delimiter (commas/quotes/CRLF are), so the cell is NOT
    // wrapped in quotes - but the apostrophe still neutralises the formula.
    expect(serialiseCsvCell('\tleading-tab')).toBe(`'\tleading-tab`);
  });

  it('does not over-quote a value that just happens to contain `=` mid-string', () => {
    // Only the first character matters for formula injection.
    expect(serialiseCsvCell('a=b')).toBe('a=b');
  });
});

describe('serialiseCsvRow', () => {
  it('joins cells with comma and terminates with CRLF', () => {
    expect(serialiseCsvRow(['a', 'b', 'c'])).toBe('a,b,c\r\n');
  });

  it('quotes individual cells as needed inside the row', () => {
    expect(serialiseCsvRow(['name', 'Doe, Jane', '=SUM(A1)']))
      .toBe(`name,"Doe, Jane",'=SUM(A1)\r\n`);
  });
});

