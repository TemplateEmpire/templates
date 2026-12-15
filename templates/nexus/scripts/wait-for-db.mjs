#!/usr/bin/env node
import { existsSync, readFileSync } from 'fs';
import postgres from 'postgres';

const RETRY_DELAY_MS = 1_000;
const DEFAULT_POSTGRES_PORT = '55432';
const DEFAULT_POSTGRES_DB = 'nexus_admin';

function parseEnvFile(filePath) {
  if (!existsSync(filePath)) return {};

  const values = {};
  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const match = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (!match) continue;

    const [, key, rawValue] = match;
    let value = rawValue.trim();
    const quote = value[0];
    if ((quote === '"' || quote === "'") && value.endsWith(quote)) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }

  return values;
}

function mergedEnv() {
  return {
    ...parseEnvFile('.env.example'),
    ...parseEnvFile('.env'),
    ...process.env,
  };
}

function databaseUrlFrom(env) {
  const explicit = env.DATABASE_URL?.trim();
  if (explicit) return explicit;

  const user = env.POSTGRES_USER || 'postgres';
  const password = env.POSTGRES_PASSWORD || 'postgres';
  const host = env.POSTGRES_HOST || 'localhost';
  const port = env.POSTGRES_PORT || DEFAULT_POSTGRES_PORT;
  const dbName = env.POSTGRES_DB || DEFAULT_POSTGRES_DB;

  return `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${dbName}`;
}

function databaseLabel(env) {
  const host = env.POSTGRES_HOST || 'localhost';
  const port = env.POSTGRES_PORT || DEFAULT_POSTGRES_PORT;
  const dbName = env.POSTGRES_DB || DEFAULT_POSTGRES_DB;
  return `${host}:${port}/${dbName}`;
}

function errorDetail(error) {
  if (error instanceof AggregateError) {
    const details = error.errors
      .map((item) => (item instanceof Error ? item.message : String(item)))
      .filter(Boolean);
    return details.join('; ') || error.message;
  }

  if (error instanceof Error) return error.message;
  return String(error);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function probe(databaseUrl) {
  const sql = postgres(databaseUrl, {
    max: 1,
    connect_timeout: 3,
    idle_timeout: 1,
  });

  try {
    await sql`select 1`;
  } finally {
    await sql.end({ timeout: 1 });
  }
}

async function main() {
  const env = mergedEnv();
  const databaseUrl = databaseUrlFrom(env);
  const timeoutMs = Number(env.DB_WAIT_TIMEOUT_MS || 60_000);
  const startedAt = Date.now();
  let lastError;

  while (Date.now() - startedAt < timeoutMs) {
    try {
      await probe(databaseUrl);
      return;
    } catch (error) {
      lastError = error;
      await sleep(RETRY_DELAY_MS);
    }
  }

  console.error('');
  console.error('  database preflight: PostgreSQL is not reachable');
  console.error('');
  console.error(`    Expected local database: ${databaseLabel(env)}`);
  console.error('    Start or inspect the demo database:');
  console.error('    docker compose -f docker-compose.demo.yml up -d');
  console.error('    docker compose -f docker-compose.demo.yml ps');
  console.error('    docker compose -f docker-compose.demo.yml logs postgres');
  console.error('');
  if (lastError) {
    console.error(`    Detail: ${errorDetail(lastError)}`);
    console.error('');
  }
  process.exitCode = 1;
}

main().catch((error) => {
  console.error('');
  console.error('  database preflight failed');
  console.error('');
  console.error(`    Detail: ${errorDetail(error)}`);
  console.error('');
  process.exitCode = 1;
});
