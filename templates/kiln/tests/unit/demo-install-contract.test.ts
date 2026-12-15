import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

function read(path: string): string {
  return readFileSync(path, 'utf8');
}

describe('the full-stack templates demo install contract', () => {
  it('waits for Postgres before migrate and seed commands', () => {
    const packageJson = JSON.parse(read('package.json')) as {
      scripts: Record<string, string>;
    };

    expect(packageJson.scripts['predb:migrate']).toBe('node scripts/wait-for-db.mjs');
    expect(packageJson.scripts['predb:seed']).toBe('node scripts/wait-for-db.mjs');
    expect(packageJson.scripts['db:migrate']).toBe('tsx src/lib/db/migrate.ts');
    expect(packageJson.scripts['db:seed']).toBe('tsx src/lib/db/seed.ts');
  });

  it('keeps the documented demo database port consistent across scripts and compose', () => {
    const envExample = read('.env.example');
    const waitForDb = read('scripts/wait-for-db.mjs');
    const checkDevDb = read('scripts/check-dev-db.mjs');
    const compose = read('docker-compose.demo.yml');

    expect(envExample).toContain('POSTGRES_PORT="5431"');
    expect(waitForDb).toContain("const DEFAULT_POSTGRES_PORT = '5431';");
    expect(checkDevDb).toContain("env.POSTGRES_PORT || '5431'");
    expect(compose).toContain('"127.0.0.1:5431:5432"');
  });

  it('documents the developer-copyable first-run sequence and seeded demo credentials', () => {
    const installation = read('INSTALLATION.md');
    const quickStart = installation.slice(
      installation.indexOf('## Quick Start'),
      installation.indexOf('## Manual setup'),
    );

    expect(quickStart).toContain('docker compose -f docker-compose.demo.yml up -d');
    expect(quickStart).toContain('pnpm db:migrate');
    expect(quickStart).toContain('pnpm db:seed');
    expect(quickStart).toContain('pnpm dev');
    expect(installation).toContain('demo@example.com');
    expect(installation).toContain('admin@example.com');
    expect(installation).toContain('Password123!!');
    expect(installation).toContain('scripts wait up to 60 seconds');
  });

  it('loads .env before database scripts read typed env values', () => {
    const packageJson = JSON.parse(read('package.json')) as {
      dependencies: Record<string, string>;
    };
    const envSource = read('src/lib/env.ts');

    expect(packageJson.dependencies).toHaveProperty('@next/env');
    expect(envSource).toContain("import { loadEnvConfig } from '@next/env';");
    expect(envSource).toContain('loadEnvConfig(process.cwd())');
  });

  it('keeps the production Docker upload volume aligned with the local storage driver', () => {
    const dockerfile = read('Dockerfile');
    const compose = read('docker-compose.prod.yml');
    const storage = read('src/lib/uploads/storage.ts');

    expect(storage).toContain("path.join(process.cwd(), 'uploads')");
    expect(compose).toContain('prod-uploads:/app/uploads');
    expect(dockerfile).toContain('/app/uploads');
    expect(dockerfile).not.toContain('/app/public/uploads');
  });

  it('keeps Drizzle migration metadata aligned with shipped migration files', () => {
    const journal = JSON.parse(read('src/lib/db/migrations/meta/_journal.json')) as {
      entries: Array<{ idx: number; tag: string }>;
    };
    const migrationFiles = readdirSync('src/lib/db/migrations')
      .filter((name) => /^\d{4}_.+\.sql$/.test(name))
      .sort();

    expect(migrationFiles).toEqual(journal.entries.map((entry) => `${entry.tag}.sql`));
    for (const entry of journal.entries) {
      const prefix = entry.idx.toString().padStart(4, '0');
      expect(existsSync(`src/lib/db/migrations/meta/${prefix}_snapshot.json`)).toBe(true);
    }
  });
});
