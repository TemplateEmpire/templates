import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { openApiSpec } from '@/app/api/docs/openapi-spec';

const ROUTE_METHOD_PATTERN = /export async function (GET|POST|PUT|PATCH|DELETE)\b/g;
const SKIPPED_SELF_DOCUMENTING_ROUTES = new Set([
  '/api/uploads/file/{key}', // local storage driver implementation detail; public downloads use /api/uploads/{id}/download
]);

function listRouteFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) return listRouteFiles(fullPath);
    return entry.name === 'route.ts' ? [fullPath] : [];
  });
}

function routePathFromFile(filePath: string): string {
  const routeDir = path.dirname(path.relative(path.join(process.cwd(), 'src', 'app'), filePath));
  const segments = routeDir
    .split(path.sep)
    .filter((segment) => segment && !segment.startsWith('('))
    .map((segment) => {
      if (segment.startsWith('[...') && segment.endsWith(']')) {
        return `{${segment.slice(4, -1)}}`;
      }
      if (segment.startsWith('[') && segment.endsWith(']')) {
        return `{${segment.slice(1, -1)}}`;
      }
      return segment;
    });
  return `/${segments.join('/')}`;
}

function exportedMethods(filePath: string): string[] {
  const source = readFileSync(filePath, 'utf8');
  return [...source.matchAll(ROUTE_METHOD_PATTERN)].map((match) => match[1]!.toLowerCase());
}

describe('OpenAPI route coverage', () => {
  it('documents every shipped API route method', () => {
    const documentedPaths = openApiSpec.paths as Record<string, Record<string, unknown>>;
    const routeFiles = listRouteFiles(path.join(process.cwd(), 'src', 'app'));

    const missing = routeFiles.flatMap((filePath) => {
      const routePath = routePathFromFile(filePath);
      if (SKIPPED_SELF_DOCUMENTING_ROUTES.has(routePath)) return [];
      return exportedMethods(filePath)
        .filter((method) => !documentedPaths[routePath]?.[method])
        .map((method) => `${method.toUpperCase()} ${routePath}`);
    });

    expect(missing).toEqual([]);
  });

  it('documents shared auth and rate-limit responses on secured operations', () => {
    const documentedPaths = openApiSpec.paths as Record<string, Record<string, OpenApiOperation>>;
    const missing = Object.entries(documentedPaths).flatMap(([routePath, pathItem]) =>
      Object.entries(pathItem).flatMap(([method, operation]) => {
        if (!operation.security) return [];
        const responses = operation.responses ?? {};
        const missingResponses = ['401', '429'].filter((status) => !responses[status]);
        return missingResponses.map((status) => `${method.toUpperCase()} ${routePath} missing ${status}`);
      }),
    );

    expect(missing).toEqual([]);
  });

  it('matches notification preference validator requirements', () => {
    const patch = getOperation('/api/settings/notifications', 'patch');
    const schema = getJsonSchema(patch);
    const preferences = schema.properties?.preferences as OpenApiSchema | undefined;
    const item = preferences?.items;

    expect(preferences?.minItems).toBe(1);
    expect(preferences?.maxItems).toBe(20);
    expect(item?.required).toEqual(['type', 'emailEnabled', 'inAppEnabled']);
    expect(item?.properties?.type?.minLength).toBe(1);
    expect(item?.properties?.type?.maxLength).toBe(50);
  });

  it('documents first-password setup for passwordless accounts', () => {
    const patch = getOperation('/api/users/me/password', 'patch');
    const schema = getJsonSchema(patch);

    expect(schema.required).toEqual(['newPassword']);
    expect(schema.properties?.currentPassword?.description).toContain('already has a password');
    expect(Object.keys(patch.responses ?? {}).sort()).toEqual(['200', '400', '401', '403', '404', '429']);
  });

  it('documents known forbidden and Stripe webhook error responses', () => {
    expect(getOperation('/api/activities', 'post').responses?.['403']).toBeDefined();
    expect(getOperation('/api/uploads/{id}/download', 'get').responses?.['403']).toBeDefined();
    expect(getOperation('/api/uploads/{id}/download', 'get').responses?.['302']).toBeDefined();

    const stripeResponses = getOperation('/api/webhooks/stripe', 'post').responses ?? {};
    expect(Object.keys(stripeResponses).sort()).toEqual(['200', '400', '411', '413', '500', '503']);
  });

  it('documents 429 responses on public rate-limited operations', () => {
    const publicRateLimitedOperations: Array<[string, string]> = [
      ['/api/docs', 'get'],
      ['/api/auth/register', 'post'],
      ['/api/auth/login', 'post'],
      ['/api/auth/forgot-password', 'post'],
      ['/api/auth/reset-password', 'post'],
      ['/api/auth/magic-link/request', 'post'],
      ['/api/auth/magic-link/verify', 'get'],
      ['/api/auth/magic-link/verify', 'post'],
      ['/api/auth/resend-verification', 'post'],
      ['/api/auth/oauth/google', 'get'],
      ['/api/auth/oauth/google/callback', 'get'],
      ['/api/auth/oauth/github', 'get'],
      ['/api/auth/oauth/github/callback', 'get'],
      ['/api/analytics/track', 'post'],
      ['/api/consent', 'post'],
      ['/api/consent', 'delete'],
      ['/api/csp-report', 'post'],
    ];

    const missing = publicRateLimitedOperations
      .filter(([pathName, method]) => !getOperation(pathName, method).responses?.['429'])
      .map(([pathName, method]) => `${method.toUpperCase()} ${pathName}`);

    expect(missing).toEqual([]);
  });

  it('documents dashboard period query parameters where runtime accepts them', () => {
    expect(getOperation('/api/dashboard/summary', 'get').parameters?.some((p) => p.name === 'period')).toBe(true);
    expect(getOperation('/api/dashboard/metrics', 'get').parameters?.some((p) => p.name === 'period')).toBe(true);
  });

  it('documents runtime error details and rate-limit retry metadata', () => {
    const spec = openApiSpec as {
      components: {
        schemas: Record<string, OpenApiSchema>;
        responses: Record<string, OpenApiResponse>;
      };
    };
    const errorEnvelope = spec.components.schemas.ErrorEnvelope;
    const rateLimited = spec.components.responses.RateLimited;
    expect(errorEnvelope).toBeDefined();
    expect(rateLimited).toBeDefined();

    const details = errorEnvelope!.properties?.error?.properties?.details;
    const rateLimitSchema = rateLimited!.content?.['application/json']?.schema;

    expect(details?.type).toBe('array');
    expect(details?.items?.required).toEqual(['field', 'message']);
    expect(details?.items?.properties?.field?.type).toBe('string');
    expect(details?.items?.properties?.message?.type).toBe('string');
    expect(rateLimited!.headers?.['Retry-After']).toBeDefined();
    expect(JSON.stringify(rateLimitSchema)).toContain('retryAfter');
  });
});

type OpenApiOperation = {
  security?: unknown;
  parameters?: Array<{ name?: string }>;
  responses?: Record<string, unknown>;
  requestBody?: {
    content?: {
      'application/json'?: {
        schema?: OpenApiSchema;
      };
    };
  };
};

type OpenApiSchema = {
  type?: string;
  description?: string;
  minItems?: number;
  maxItems?: number;
  minLength?: number;
  maxLength?: number;
  required?: string[];
  items?: OpenApiSchema;
  properties?: Record<string, OpenApiSchema>;
};

type OpenApiResponse = {
  headers?: Record<string, unknown>;
  content?: {
    'application/json'?: {
      schema?: unknown;
    };
  };
};

function getOperation(pathName: string, method: string): OpenApiOperation {
  const paths = openApiSpec.paths as Record<string, Record<string, OpenApiOperation>>;
  const operation = paths[pathName]?.[method];
  expect(operation).toBeDefined();
  return operation!;
}

function getJsonSchema(operation: OpenApiOperation): OpenApiSchema {
  const schema = operation.requestBody?.content?.['application/json']?.schema;
  expect(schema).toBeDefined();
  return schema!;
}
