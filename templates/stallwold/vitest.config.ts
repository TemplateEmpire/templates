import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'node',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    fileParallelism: false,
    testTimeout: 45_000,
    hookTimeout: 45_000,
    coverage: {
      provider: 'v8',
      // Vitest owns the core auth/billing/security modules; page/components are
      // verified through build and Playwright instead of unit coverage.
      include: [
        'src/proxy.ts',
        'src/lib/api-utils.ts',
        'src/lib/env.ts',
        'src/lib/errors.ts',
        'src/lib/rate-limit.ts',
        'src/lib/auth/**/*.ts',
        'src/lib/email/index.ts',
        'src/services/auth.service.ts',
        'src/services/billing.service.ts',
        'src/validators/auth.schema.ts',
        'src/validators/billing.schema.ts',
      ],
      exclude: ['src/**/*.d.ts'],
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
