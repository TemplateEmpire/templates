import { sql } from 'drizzle-orm';
import nodemailer from 'nodemailer';
import { db } from '@/lib/db';
import { SITE_CONFIG } from '@/lib/site-config';
import { getLocalUploadsDir } from '@/lib/uploads/storage';
import { logger } from '@/lib/logger';

export type HealthStatus = 'ok' | 'slow' | 'down' | 'not_configured';

export interface HealthCheckRow {
  key: 'database' | 'email' | 'storage';
  label: string;
  status: HealthStatus;
  latencyMs: number | null;
  detail: string | null;
}

const DEFAULT_TIMEOUT_MS = 2000;
const SLOW_THRESHOLD_MS = 1000;

function timeoutPromise<T>(ms: number, label: string): Promise<T> {
  return new Promise<T>((_, reject) => {
    setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
  });
}

async function runWithTimeout<T>(
  fn: () => Promise<T>,
  ms: number,
  label: string,
): Promise<T> {
  return Promise.race([fn(), timeoutPromise<T>(ms, label)]);
}

export async function checkDatabase(): Promise<HealthCheckRow> {
  const start = Date.now();
  try {
    await runWithTimeout(
      async () => {
        await db.execute(sql`SELECT 1`);
      },
      DEFAULT_TIMEOUT_MS,
      'db',
    );
    const latencyMs = Date.now() - start;
    return {
      key: 'database',
      label: 'Database',
      status: latencyMs > SLOW_THRESHOLD_MS ? 'slow' : 'ok',
      latencyMs,
      detail: 'PostgreSQL',
    };
  } catch (err) {
    logger.error({ err }, 'health: database check failed');
    return {
      key: 'database',
      label: 'Database',
      status: 'down',
      latencyMs: Date.now() - start,
      detail: 'connection failed',
    };
  }
}

export async function checkEmail(): Promise<HealthCheckRow> {
  const host = process.env.SMTP_HOST;
  if (!host) {
    return {
      key: 'email',
      label: 'Email service',
      status: 'not_configured',
      latencyMs: null,
      detail: 'SMTP_HOST not set',
    };
  }

  const start = Date.now();
  try {
    const transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth:
        process.env.SMTP_USER && process.env.SMTP_PASS
          ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
          : undefined,
      connectionTimeout: DEFAULT_TIMEOUT_MS,
      greetingTimeout: DEFAULT_TIMEOUT_MS,
    });
    await runWithTimeout(() => transporter.verify(), DEFAULT_TIMEOUT_MS, 'smtp');
    const latencyMs = Date.now() - start;
    return {
      key: 'email',
      label: 'Email service',
      status: latencyMs > SLOW_THRESHOLD_MS ? 'slow' : 'ok',
      latencyMs,
      detail: `SMTP ${host}`,
    };
  } catch (err) {
    logger.error({ err }, 'health: email check failed');
    return {
      key: 'email',
      label: 'Email service',
      status: 'down',
      latencyMs: Date.now() - start,
      detail: 'SMTP unreachable',
    };
  }
}

export async function checkStorage(): Promise<HealthCheckRow> {
  const provider = SITE_CONFIG.uploads.provider;
  const start = Date.now();

  if (provider === 'local') {
    try {
      const fs = await import('node:fs/promises');
      const dir = getLocalUploadsDir();
      await runWithTimeout(
        async () => {
          await fs.mkdir(dir, { recursive: true });
          await fs.access(dir, fs.constants.W_OK);
        },
        DEFAULT_TIMEOUT_MS,
        'local-storage',
      );
      const latencyMs = Date.now() - start;
      return {
        key: 'storage',
        label: 'File storage',
        status: latencyMs > SLOW_THRESHOLD_MS ? 'slow' : 'ok',
        latencyMs,
        detail: `local: ${dir}`,
      };
    } catch (err) {
      logger.error({ err }, 'health: local storage check failed');
      return {
        key: 'storage',
        label: 'File storage',
        status: 'down',
        latencyMs: Date.now() - start,
        detail: 'uploads dir not writable',
      };
    }
  }

  const bucket = process.env.S3_BUCKET;
  if (!bucket) {
    return {
      key: 'storage',
      label: 'File storage',
      status: 'not_configured',
      latencyMs: null,
      detail: `${provider}: S3_BUCKET not set`,
    };
  }

  try {
    const { S3Client, HeadBucketCommand } = await import('@aws-sdk/client-s3');
    const client = new S3Client({
      region: process.env.S3_REGION ?? 'us-east-1',
      endpoint: process.env.S3_ENDPOINT,
      credentials:
        process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY
          ? {
              accessKeyId: process.env.S3_ACCESS_KEY_ID,
              secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
            }
          : undefined,
      requestHandler: { requestTimeout: DEFAULT_TIMEOUT_MS, connectionTimeout: DEFAULT_TIMEOUT_MS },
    });
    await runWithTimeout(
      () => client.send(new HeadBucketCommand({ Bucket: bucket })),
      DEFAULT_TIMEOUT_MS,
      's3',
    );
    const latencyMs = Date.now() - start;
    return {
      key: 'storage',
      label: 'File storage',
      status: latencyMs > SLOW_THRESHOLD_MS ? 'slow' : 'ok',
      latencyMs,
      detail: `${provider}: ${bucket}`,
    };
  } catch (err) {
    logger.error({ err }, 'health: s3 storage check failed');
    return {
      key: 'storage',
      label: 'File storage',
      status: 'down',
      latencyMs: Date.now() - start,
      detail: `${provider}: bucket unreachable`,
    };
  }
}

export interface HealthSummary {
  checks: HealthCheckRow[];
  overall: HealthStatus;
  checkedAt: string;
}

export async function getHealthSummary(): Promise<HealthSummary> {
  const checks = await Promise.all([
    checkDatabase(),
    checkEmail(),
    checkStorage(),
  ]);

  const ranked: Record<HealthStatus, number> = { ok: 0, slow: 1, not_configured: 2, down: 3 };
  let worst: HealthStatus = 'ok';
  for (const check of checks) {
    if (check.status === 'not_configured') continue;
    if (ranked[check.status] > ranked[worst]) worst = check.status;
  }

  return {
    checks,
    overall: worst,
    checkedAt: new Date().toISOString(),
  };
}
