#!/usr/bin/env node
import { existsSync, readFileSync } from 'fs';
import postgres from 'postgres';

const REQUIRED_TABLES = ['users', 'sessions', 'rate_limits'];
const REQUIRED_COLUMNS = [{ table: 'users', column: 'role_id' }];
const DEMO_EMAILS = ['demo@example.com', 'admin@example.com'];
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

function printFailure(title, lines, detail) {
  console.error('');
  console.error(`  dev preflight: ${title}`);
  console.error('');
  for (const line of lines) {
    console.error(`    ${line}`);
  }
  if (detail) {
    console.error('');
    console.error(`    Detail: ${detail}`);
  }
  console.error('');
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

function skipped(env) {
  return ['1', 'true', 'yes'].includes(String(env.SKIP_DEV_DB_CHECK || '').toLowerCase());
}

async function main() {
  const env = mergedEnv();

  if (skipped(env)) {
    return;
  }

  const sql = postgres(databaseUrlFrom(env), {
    max: 1,
    connect_timeout: 3,
    idle_timeout: 1,
  });

  try {
    await sql`select 1`;
  } catch (error) {
    printFailure(
      'PostgreSQL is not reachable',
      [
        `Expected local database: ${databaseLabel(env)}`,
        'Start the demo database, then run migrations and seed data:',
        'docker compose -f docker-compose.demo.yml up -d',
        'pnpm db:migrate',
        'pnpm db:seed',
        'pnpm dev',
        'Set SKIP_DEV_DB_CHECK=true only if you intentionally want marketing pages without a database.',
      ],
      errorDetail(error),
    );
    process.exitCode = 1;
    return;
  }

  try {
    const tableRows = await sql`
      select table_name
      from information_schema.tables
      where table_schema = 'public'
        and table_name in ${sql(REQUIRED_TABLES)}
    `;
    const presentTables = new Set(tableRows.map((row) => row.table_name));
    const missingTables = REQUIRED_TABLES.filter((table) => !presentTables.has(table));

    if (missingTables.length > 0) {
      printFailure(
        'database migrations have not been applied',
        [
          `Missing tables: ${missingTables.join(', ')}`,
          'Run:',
          'pnpm db:migrate',
          'pnpm db:seed',
          'pnpm dev',
        ],
      );
      process.exitCode = 1;
      return;
    }

    const requiredTables = [...new Set(REQUIRED_COLUMNS.map((item) => item.table))];
    const columnRows = await sql`
      select table_name, column_name
      from information_schema.columns
      where table_schema = 'public'
        and table_name in ${sql(requiredTables)}
    `;
    const presentColumns = new Set(columnRows.map((row) => `${row.table_name}.${row.column_name}`));
    const missingColumns = REQUIRED_COLUMNS.filter(
      (item) => !presentColumns.has(`${item.table}.${item.column}`),
    );

    if (missingColumns.length > 0) {
      printFailure(
        'database does not match the the full-stack templates schema',
        [
          `Expected local database: ${databaseLabel(env)}`,
          `Missing columns: ${missingColumns.map((item) => `${item.table}.${item.column}`).join(', ')}`,
          'This usually means .env is pointing at another template database or an old local volume.',
          'For the bundled Docker setup, .env should contain:',
          `POSTGRES_PORT="${DEFAULT_POSTGRES_PORT}"`,
          `POSTGRES_DB="${DEFAULT_POSTGRES_DB}"`,
          'Then reset and rerun:',
          'docker compose -f docker-compose.demo.yml down -v',
          'docker compose -f docker-compose.demo.yml up -d',
          'pnpm db:migrate',
          'pnpm db:seed:demo',
          'pnpm dev',
        ],
      );
      process.exitCode = 1;
      return;
    }

    const seededUsers = await sql`
      select email
      from users
      where email in ${sql(DEMO_EMAILS)}
    `;
    const presentEmails = new Set(seededUsers.map((row) => row.email));
    const missingEmails = DEMO_EMAILS.filter((email) => !presentEmails.has(email));

    if (missingEmails.length > 0) {
      printFailure(
        'demo users have not been seeded',
        [
          `Missing demo users: ${missingEmails.join(', ')}`,
          'Run:',
          'pnpm db:seed',
          'pnpm dev',
        ],
      );
      process.exitCode = 1;
    }
  } finally {
    await sql.end({ timeout: 1 });
  }
}

main().catch((error) => {
  printFailure(
    'database check failed',
    [
      'Run the demo setup again:',
      'docker compose -f docker-compose.demo.yml up -d',
      'pnpm db:migrate',
      'pnpm db:seed',
      'pnpm dev',
    ],
    errorDetail(error),
  );
  process.exitCode = 1;
});
