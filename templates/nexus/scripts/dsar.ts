#!/usr/bin/env tsx
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { collectUserData } from '@/lib/compliance/dsar';
import { closeDb } from '@/lib/db';
import { logger } from '@/lib/logger';

function usage(): never {
  console.error('Usage: pnpm dsar <userId> [outputPath]');
  console.error('Operator-only: writes a PII export. Run on a restricted or encrypted volume.');
  process.exit(1);
}

function defaultOutputPath(userId: string): string {
  const safeUserId = userId.replace(/[^a-zA-Z0-9_-]/g, '_');
  const date = new Date().toISOString().slice(0, 10);
  return path.join(process.cwd(), 'dsar-exports', `data-export-${safeUserId}-${date}.json`);
}

async function main() {
  const userId = process.argv[2]?.trim();
  if (!userId) usage();

  const outputPath = process.argv[3]
    ? path.resolve(process.cwd(), process.argv[3])
    : defaultOutputPath(userId);

  const data = await collectUserData(userId);
  if (data.tables.users.length === 0) {
    throw new Error(`No user found for id ${userId}; refusing to write an empty DSAR export.`);
  }
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(data, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 });
  logger.info({ userId, outputPath }, 'dsar: export written');
  process.stdout.write(`${outputPath}\n`);
}

async function run(): Promise<void> {
  try {
    await main();
  } catch (error) {
    logger.error({ err: error }, 'dsar: export failed');
    process.exitCode = 1;
  } finally {
    await closeDb().catch((error: unknown) => {
      logger.warn({ err: error }, 'dsar: database close failed');
    });
  }
}

void run();
