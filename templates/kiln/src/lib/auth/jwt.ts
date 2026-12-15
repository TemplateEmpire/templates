import { randomBytes } from 'crypto';
import { SignJWT, jwtVerify, type JWTPayload } from 'jose';
import { requireProductionEnvVars } from '@/lib/env';

// Lazy-initialised: avoids module-evaluation throw during `next build`
// (which sets NODE_ENV=production before page-data collection).
let _secret: Uint8Array | null = null;

const PLACEHOLDER_PATTERNS = ['change-me', 'change-in-production', 'dev-only', 'demo-secret'];

function getSecret(): Uint8Array {
  if (_secret) return _secret;
  requireProductionEnvVars(['JWT_SECRET']);
  const raw = process.env.JWT_SECRET;

  // Reject known placeholder values in production. Demo deployments are still
  // public production surfaces, so they need unique signing secrets too.
  if (raw && process.env.NODE_ENV === 'production') {
    const lower = raw.toLowerCase();
    if (PLACEHOLDER_PATTERNS.some((p) => lower.includes(p))) {
      throw new Error(
        'JWT_SECRET contains a placeholder value. Set a unique, random secret for production.',
      );
    }
  }

  // In dev/test, generate a random secret per process (no hardcoded secret in source)
  _secret = raw ? new TextEncoder().encode(raw) : randomBytes(32);
  return _secret;
}

export interface AccessTokenPayload extends JWTPayload {
  userId: string;
  role: string;
  sessionId: string;
}

export async function signAccessToken(
  payload: Omit<AccessTokenPayload, keyof JWTPayload>,
): Promise<string> {
  const expiry = process.env.JWT_ACCESS_TOKEN_EXPIRY || '15m';
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiry)
    .sign(getSecret());
}

export async function verifyAccessToken(token: string): Promise<AccessTokenPayload> {
  const { payload } = await jwtVerify(token, getSecret(), { algorithms: ['HS256'] });
  if (
    typeof payload.userId !== 'string' ||
    typeof payload.role !== 'string' ||
    typeof payload.sessionId !== 'string' ||
    payload.sessionId.length === 0
  ) {
    throw new Error('Access token is missing required session context');
  }
  return payload as AccessTokenPayload;
}
