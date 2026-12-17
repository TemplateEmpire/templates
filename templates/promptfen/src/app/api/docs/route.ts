import { NextResponse } from 'next/server';
import { openApiSpec } from './openapi-spec';

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const format = url.searchParams.get('format');
  const nonce = request.headers.get('x-nonce');
  const nonceAttr = nonce ? ` nonce="${escapeHtmlAttr(nonce)}"` : '';

  // Derive server URL from request origin so it's always accurate
  const origin = process.env.NEXT_PUBLIC_APP_URL || url.origin;
  const spec = { ...openApiSpec, servers: [{ url: origin, description: 'Current environment' }] };
  const pageTitle = escapeHtmlAttr(`${spec.info.title} Docs`);

  if (format === 'json') {
    return NextResponse.json(spec);
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${pageTitle}</title>
</head>
<body>
  <script${nonceAttr} id="api-reference" data-url="/api/docs?format=json"></script>
  <script${nonceAttr} src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
</body>
</html>`;

  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
