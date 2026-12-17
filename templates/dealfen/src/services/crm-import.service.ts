import { and, eq } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';

import { db } from '@/lib/db';
import { crmCompanies, crmContacts } from '@/lib/db/schema';
import { ValidationError } from '@/lib/errors';

type MappingKey = 'firstName' | 'lastName' | 'email' | 'phone' | 'role' | 'company' | 'tags' | 'notes';

interface ImportInput {
  csv: string;
  mapping?: Partial<Record<MappingKey, string>>;
}

interface PreviewRow {
  rowNumber: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  company: string;
  tags: string[];
  notes: string;
  valid: boolean;
  errors: string[];
}

const aliases: Record<MappingKey, string[]> = {
  company: ['company', 'company name', 'account', 'organization', 'organisation'],
  email: ['email', 'email address', 'work email'],
  firstName: ['first name', 'firstname', 'first_name', 'given name'],
  lastName: ['last name', 'lastname', 'last_name', 'surname', 'family name'],
  notes: ['notes', 'note', 'description'],
  phone: ['phone', 'phone number', 'mobile', 'telephone'],
  role: ['role', 'title', 'job title', 'position'],
  tags: ['tags', 'labels', 'segments'],
};

export async function previewContactImport(input: ImportInput) {
  const { headers, rows } = parseCsv(input.csv);
  const mapping = resolveMapping(headers, input.mapping);
  const previewRows = rows.map((row, index) => mapPreviewRow(row, mapping, index + 2));
  return {
    headers,
    mapping,
    accepted: previewRows.filter((row) => row.valid).length,
    rejected: previewRows.filter((row) => !row.valid).length,
    rows: previewRows,
  };
}

export async function importContactsFromCsv(userId: string, input: ImportInput) {
  const preview = await previewContactImport(input);
  const validRows = preview.rows.filter((row) => row.valid);
  if (validRows.length === 0) {
    throw new ValidationError([{ field: 'csv', message: 'No valid contacts found in CSV import' }]);
  }

  const now = new Date().toISOString();
  const imported = await db.transaction(async (tx) => {
    const companyCache = new Map<string, string>();
    const contactRows = [];

    for (const row of validRows) {
      let companyId: string | null = null;
      if (row.company) {
        const key = row.company.toLowerCase();
        companyId = companyCache.get(key) ?? null;
        if (!companyId) {
          const [existing] = await tx.select({ id: crmCompanies.id })
            .from(crmCompanies)
            .where(and(eq(crmCompanies.userId, userId), eq(crmCompanies.name, row.company)))
            .limit(1);
          companyId = existing?.id ?? uuidv4();
          if (!existing) {
            await tx.insert(crmCompanies).values({
              id: companyId,
              userId,
              name: row.company,
              createdAt: now,
              updatedAt: now,
            });
          }
          companyCache.set(key, companyId);
        }
      }

      contactRows.push({
        id: uuidv4(),
        userId,
        companyId,
        firstName: row.firstName,
        lastName: row.lastName,
        email: row.email,
        phone: row.phone || null,
        role: row.role || null,
        tags: row.tags,
        notes: row.notes || null,
        createdAt: now,
        updatedAt: now,
      });
    }

    await tx.insert(crmContacts).values(contactRows);
    return contactRows.length;
  });

  return {
    imported,
    rejected: preview.rejected,
    rows: preview.rows,
  };
}

function parseCsv(csv: string) {
  const records = csv
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0)
    .map(parseCsvLine);
  const headers = records[0]?.map((header) => header.trim()) ?? [];
  if (headers.length === 0) {
    throw new ValidationError([{ field: 'csv', message: 'CSV must include a header row' }]);
  }

  return {
    headers,
    rows: records.slice(1).map((record) => Object.fromEntries(headers.map((header, index) => [header, record[index]?.trim() ?? '']))),
  };
}

function parseCsvLine(line: string) {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];
    if (char === '"' && inQuotes && next === '"') {
      current += '"';
      index += 1;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      cells.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  cells.push(current);
  return cells;
}

function resolveMapping(headers: string[], provided?: Partial<Record<MappingKey, string>>) {
  const normalized = new Map(headers.map((header) => [normalize(header), header]));
  return Object.fromEntries(
    (Object.keys(aliases) as MappingKey[]).map((key) => [
      key,
      provided?.[key]
        ?? aliases[key].map((alias) => normalized.get(normalize(alias))).find(Boolean)
        ?? '',
    ]),
  ) as Record<MappingKey, string>;
}

function mapPreviewRow(row: Record<string, string>, mapping: Record<MappingKey, string>, rowNumber: number): PreviewRow {
  const tags = cell(row, mapping.tags)
    .split(/[|;]/)
    .map((tag) => tag.trim())
    .filter(Boolean);
  const preview: PreviewRow = {
    rowNumber,
    company: cell(row, mapping.company),
    email: cell(row, mapping.email).toLowerCase(),
    firstName: cell(row, mapping.firstName),
    lastName: cell(row, mapping.lastName),
    notes: cell(row, mapping.notes),
    phone: cell(row, mapping.phone),
    role: cell(row, mapping.role),
    tags,
    valid: true,
    errors: [],
  };

  if (!preview.firstName) preview.errors.push('Missing first name');
  if (!preview.lastName) preview.errors.push('Missing last name');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(preview.email)) preview.errors.push('Invalid email');
  preview.valid = preview.errors.length === 0;
  return preview;
}

function cell(row: Record<string, string>, header: string) {
  return header ? (row[header] ?? '').trim() : '';
}

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/[_-]+/g, ' ');
}
