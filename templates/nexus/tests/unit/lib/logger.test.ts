import { describe, it, expect } from 'vitest';
import { createLogger } from '@/lib/logger';
import { generateCorrelationId, isValidCorrelationId } from '@/lib/correlation-id';

describe('createLogger', () => {
  it('creates logger with correlation ID', async () => {
    const logger = createLogger('test-correlation-id');
    expect(logger).toBeDefined();
    expect(typeof logger.info).toBe('function');
    expect(typeof logger.error).toBe('function');
    expect(typeof logger.warn).toBe('function');
    expect(typeof logger.debug).toBe('function');
  });
});

describe('correlationId', () => {
  it('generates valid UUID', async () => {
    const id = generateCorrelationId();
    expect(isValidCorrelationId(id)).toBe(true);
  });

  it('validates UUID format', async () => {
    expect(isValidCorrelationId('not-a-uuid')).toBe(false);
    expect(isValidCorrelationId('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
  });
});

