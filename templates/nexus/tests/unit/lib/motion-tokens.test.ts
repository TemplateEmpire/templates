import { describe, it, expect } from 'vitest';
import { DURATION, EASE, STAGGER } from '@/lib/motion-tokens';

describe('motion-tokens', () => {
  it('exports duration values as positive numbers', async () => {
    Object.values(DURATION).forEach((v) => {
      expect(v).toBeGreaterThan(0);
      expect(typeof v).toBe('number');
    });
  });

  it('exports ease arrays with 4 control points', async () => {
    Object.values(EASE).forEach((arr) => {
      expect(arr).toHaveLength(4);
    });
  });

  it('exports stagger values in ascending order', async () => {
    expect(STAGGER.tight).toBeLessThan(STAGGER.base);
    expect(STAGGER.base).toBeLessThan(STAGGER.relaxed);
  });
});

