import { describe, it, expect } from 'vitest';
import {
  AppError,
  NotFoundError,
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  RateLimitError,
  ConflictError,
} from '@/lib/errors';

describe('AppError', () => {
  it('creates error with code, message, and status', async () => {
    const error = new AppError('TEST_ERROR', 'test message', 418);
    expect(error.code).toBe('TEST_ERROR');
    expect(error.message).toBe('test message');
    expect(error.statusCode).toBe(418);
    expect(error).toBeInstanceOf(Error);
  });

  it('defaults to 500 status code', async () => {
    const error = new AppError('TEST', 'message');
    expect(error.statusCode).toBe(500);
  });
});

describe('NotFoundError', () => {
  it('creates 404 error with generic message by default (no ID enumeration)', async () => {
    const error = new NotFoundError('User', 'abc-123');
    expect(error.statusCode).toBe(404);
    expect(error.code).toBe('NOT_FOUND');
    expect(error.message).toContain('User');
    expect(error.message).not.toContain('abc-123');
  });

  it('exposes the ID when explicitly opted in (public resources only)', async () => {
    const error = new NotFoundError('Doc', 'public-slug', { exposeId: true });
    expect(error.message).toContain('Doc');
    expect(error.message).toContain('public-slug');
  });
});

describe('ValidationError', () => {
  it('creates 400 error with field details', async () => {
    const details = [
      { field: 'email', message: 'Invalid email' },
      { field: 'password', message: 'Too short' },
    ];
    const error = new ValidationError(details);
    expect(error.statusCode).toBe(400);
    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.details).toHaveLength(2);
    expect(error.details?.[0]?.field).toBe('email');
  });
});

describe('UnauthorizedError', () => {
  it('creates 401 error with default message', async () => {
    const error = new UnauthorizedError();
    expect(error.statusCode).toBe(401);
    expect(error.code).toBe('UNAUTHORIZED');
    expect(error.message).toBe('Authentication required');
  });

  it('accepts custom message', async () => {
    const error = new UnauthorizedError('Token expired');
    expect(error.message).toBe('Token expired');
  });
});

describe('ForbiddenError', () => {
  it('creates 403 error', async () => {
    const error = new ForbiddenError();
    expect(error.statusCode).toBe(403);
    expect(error.code).toBe('FORBIDDEN');
  });
});

describe('RateLimitError', () => {
  it('creates 429 error with retryAfter', async () => {
    const error = new RateLimitError(60);
    expect(error.statusCode).toBe(429);
    expect(error.code).toBe('RATE_LIMITED');
    expect(error.retryAfter).toBe(60);
  });
});

describe('ConflictError', () => {
  it('creates 409 error with custom code', async () => {
    const error = new ConflictError('EMAIL_EXISTS', 'Email already registered');
    expect(error.statusCode).toBe(409);
    expect(error.code).toBe('EMAIL_EXISTS');
  });
});

