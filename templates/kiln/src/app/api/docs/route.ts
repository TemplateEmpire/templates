import { NextRequest, NextResponse } from 'next/server';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { openApiSpec } from './openapi-spec';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export async function GET(request: NextRequest): Promise<Response> {
  const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'api:docs');
  if (limited) return limited;

  const url = new URL(request.url);
  const format = url.searchParams.get('format');
  if (format && format !== 'json' && format !== 'html') {
    return NextResponse.json(
      {
        error: {
          code: 'VALIDATION_ERROR',
          message: "Unsupported docs format. Use 'json', 'html', or omit the parameter for HTML.",
        },
      },
      { status: 400 },
    );
  }

  // Derive server URL from request origin so it's always accurate
  const origin = process.env.NEXT_PUBLIC_APP_URL || url.origin;
  const spec = { ...openApiSpec, servers: [{ url: origin, description: 'Current environment' }] };

  if (format === 'json') {
    return NextResponse.json(spec);
  }

  const specJson = escapeHtml(JSON.stringify(spec, null, 2));
  const pageTitle = escapeHtml(`${spec.info.title} Docs`);
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${pageTitle}</title>
  <style>
    body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: Canvas; color: CanvasText; }
    main { max-width: 1120px; margin: 0 auto; padding: 40px 24px; }
    a { color: LinkText; }
    pre { overflow-x: auto; border: 1px solid ButtonBorder; border-radius: 8px; padding: 20px; }
  </style>
</head>
<body>
  <main>
    <h1>${pageTitle}</h1>
    <p>OpenAPI JSON is available at <a href="/api/docs?format=json">/api/docs?format=json</a>.</p>
    <pre>${specJson}</pre>
  </main>
</body>
</html>`;

  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
