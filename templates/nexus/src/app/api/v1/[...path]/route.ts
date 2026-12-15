import { NextRequest, NextResponse } from 'next/server';

type RouteParams = { path?: string[] };
type RouteContext = { params: Promise<RouteParams> };

// Legacy v1 endpoint aliases from older dashboard builds.
const V1_ALIASES: Record<string, string> = {
  'auth/profile': '/api/users/me',
  'projects/stats': '/api/dashboard/summary',
};

const BODYLESS_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const FORWARDABLE_V1_ROOTS = new Set([
  'auth',
  'users',
  'dashboard',
  'analytics',
  'notifications',
  'settings',
  'api-keys',
  'webhooks',
  'integrations',
  'audit-logs',
  'docs',
]);

function normalizePath(path: string[]): string {
  return path.join('/').replace(/^\/+|\/+$/g, '');
}

function resolveTargetPath(legacyPath: string): string | null {
  const explicit = V1_ALIASES[legacyPath];
  if (explicit) return explicit;

  const [root = ''] = legacyPath.split('/');
  if (!FORWARDABLE_V1_ROOTS.has(root)) {
    return null;
  }

  return `/api/${legacyPath}`;
}

async function forwardLegacyRequest(
  request: NextRequest,
  context: RouteContext,
): Promise<NextResponse> {
  const { path = [] } = await context.params;
  const legacyPath = normalizePath(path);

  if (!legacyPath) {
    return NextResponse.json(
      {
        error: {
          code: 'UNSUPPORTED_V1_ENDPOINT',
          message: 'Legacy endpoint /api/v1 is not supported. Use /api/docs for current routes.',
        },
      },
      { status: 400 },
    );
  }

  if (request.method === 'OPTIONS') {
    return new NextResponse(null, { status: 204 });
  }

  const targetPath = resolveTargetPath(legacyPath);
  if (!targetPath) {
    return NextResponse.json(
      {
        error: {
          code: 'UNSUPPORTED_V1_ENDPOINT',
          message: `Legacy endpoint /api/v1/${legacyPath} is not available in this starter.`,
        },
      },
      { status: 410 },
    );
  }

  const targetUrl = new URL(request.url);
  targetUrl.pathname = targetPath;

  const headers = new Headers(request.headers);
  headers.delete('host');

  const init: RequestInit = {
    method: request.method,
    headers,
    redirect: 'manual',
  };

  if (!BODYLESS_METHODS.has(request.method)) {
    init.body = await request.arrayBuffer();
  }

  const upstream = await fetch(targetUrl, init);

  if (upstream.status === 404) {
    return NextResponse.json(
      {
        error: {
          code: 'UNSUPPORTED_V1_ENDPOINT',
          message: `Legacy endpoint /api/v1/${legacyPath} is not available in this starter.`,
        },
      },
      { status: 410 },
    );
  }

  return new NextResponse(upstream.body, {
    status: upstream.status,
    headers: upstream.headers,
  });
}

export async function GET(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  return forwardLegacyRequest(request, context);
}

export async function POST(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  return forwardLegacyRequest(request, context);
}

export async function PUT(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  return forwardLegacyRequest(request, context);
}

export async function PATCH(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  return forwardLegacyRequest(request, context);
}

export async function DELETE(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  return forwardLegacyRequest(request, context);
}

export async function HEAD(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  return forwardLegacyRequest(request, context);
}

export async function OPTIONS(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  return forwardLegacyRequest(request, context);
}
