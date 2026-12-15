import { NextResponse } from 'next/server';
import { openApiSpec } from './openapi-spec';

const METHODS = ['get', 'post', 'put', 'patch', 'delete'] as const;

type HttpMethod = (typeof METHODS)[number];

interface OpenApiOperation {
  tags?: string[];
  summary?: string;
  responses?: Record<string, { description?: string }>;
  security?: unknown[];
}

type OpenApiPathItem = Partial<Record<HttpMethod, OpenApiOperation>>;

interface EndpointDoc {
  id: string;
  method: HttpMethod;
  path: string;
  tag: string;
  summary: string;
  secured: boolean;
  responses: { code: string; description: string }[];
}

interface TagGroup {
  name: string;
  description: string;
  endpoints: EndpointDoc[];
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function collectEndpointDocs(spec: typeof openApiSpec): TagGroup[] {
  const endpoints: EndpointDoc[] = [];
  const pathEntries = Object.entries(spec.paths as Record<string, OpenApiPathItem>);

  for (const [path, pathItem] of pathEntries) {
    for (const method of METHODS) {
      const operation = pathItem[method];
      if (!operation) continue;

      const tag = operation.tags?.[0] ?? 'API';
      const responses = Object.entries(operation.responses ?? {}).map(([code, response]) => ({
        code,
        description: response.description ?? 'Response',
      }));

      endpoints.push({
        id: `${method}-${slugify(path)}`,
        method,
        path,
        tag,
        summary: operation.summary ?? `${method.toUpperCase()} ${path}`,
        secured: Boolean(operation.security?.length),
        responses,
      });
    }
  }

  return spec.tags.map((tag) => ({
    name: tag.name,
    description: tag.description,
    endpoints: endpoints.filter((endpoint) => endpoint.tag === tag.name),
  })).filter((group) => group.endpoints.length > 0);
}

function renderApiDocsPage(spec: typeof openApiSpec, nonceAttr: string): string {
  const groups = collectEndpointDocs(spec);
  const endpointCount = groups.reduce((count, group) => count + group.endpoints.length, 0);
  const jsonHref = '/api/docs?format=json';
  const pageTitle = escapeHtml(`${spec.info.title} Docs`);

  const navHtml = groups.map((group) => `
      <a href="#tag-${escapeHtmlAttr(slugify(group.name))}">${escapeHtml(group.name)}</a>`).join('');

  const groupsHtml = groups.map((group) => `
      <section class="tag-section" id="tag-${escapeHtmlAttr(slugify(group.name))}">
        <div class="section-heading">
          <p class="eyebrow">${group.endpoints.length} endpoint${group.endpoints.length === 1 ? '' : 's'}</p>
          <h2>${escapeHtml(group.name)}</h2>
          <p>${escapeHtml(group.description)}</p>
        </div>
        <div class="endpoint-list">
          ${group.endpoints.map((endpoint) => `
            <article class="endpoint-card" id="${escapeHtmlAttr(endpoint.id)}">
              <div class="endpoint-line">
                <span class="method method-${endpoint.method}">${endpoint.method.toUpperCase()}</span>
                <code>${escapeHtml(endpoint.path)}</code>
                ${endpoint.secured ? '<span class="auth-badge">Bearer auth</span>' : '<span class="auth-badge auth-public">Public</span>'}
              </div>
              <h3>${escapeHtml(endpoint.summary)}</h3>
              <div class="response-list" aria-label="Responses">
                ${endpoint.responses.map((response) => `
                  <span><strong>${escapeHtml(response.code)}</strong> ${escapeHtml(response.description)}</span>
                `).join('')}
              </div>
            </article>
          `).join('')}
        </div>
      </section>`).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="description" content="Nexus Admin Dashboard API reference for auth, RBAC, user management, data import, audit logs, compliance, integrations, and system settings." />
  <title>${pageTitle}</title>
  <style${nonceAttr}>
    :root { color-scheme: light dark; --bg: Canvas; --panel: color-mix(in srgb, Canvas 94%, CanvasText 6%); --text: CanvasText; --muted: color-mix(in srgb, CanvasText 62%, Canvas); --line: color-mix(in srgb, CanvasText 22%, Canvas); --accent: LinkText; --accent-text: Canvas; --code: color-mix(in srgb, CanvasText 10%, Canvas); --shadow: 0 18px 42px color-mix(in srgb, CanvasText 12%, transparent); }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body { margin: 0; background: var(--bg); color: var(--text); line-height: 1.55; }
    a { color: inherit; }
    .shell { width: min(1120px, calc(100% - 32px)); margin: 0 auto; padding: 48px 0 64px; }
    .hero { display: grid; gap: 24px; grid-template-columns: minmax(0, 1.4fr) minmax(280px, .6fr); align-items: end; border-bottom: 1px solid var(--line); padding-bottom: 32px; }
    .eyebrow { margin: 0 0 10px; color: var(--accent); font-size: 12px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; }
    h1 { max-width: 760px; margin: 0; font-size: clamp(34px, 6vw, 72px); line-height: .95; letter-spacing: 0; }
    h2 { margin: 0; font-size: clamp(24px, 3vw, 34px); letter-spacing: 0; }
    h3 { margin: 12px 0 0; font-size: 17px; letter-spacing: 0; }
    p { color: var(--muted); }
    .hero p { max-width: 720px; font-size: 18px; }
    .hero-actions { display: flex; gap: 12px; flex-wrap: wrap; justify-content: flex-end; }
    .button { display: inline-flex; min-height: 42px; align-items: center; justify-content: center; border: 1px solid var(--line); border-radius: 6px; padding: 0 16px; text-decoration: none; font-weight: 800; }
    .button-primary { background: var(--accent); color: var(--accent-text); border-color: var(--accent); }
    .summary { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 24px 0 28px; }
    .metric { border: 1px solid var(--line); border-radius: 8px; background: var(--panel); padding: 18px; box-shadow: var(--shadow); }
    .metric strong { display: block; font-size: 28px; line-height: 1; }
    .metric span { color: var(--muted); font-size: 13px; }
    .tag-nav { position: sticky; top: 0; z-index: 1; display: flex; gap: 8px; overflow-x: auto; margin: 0 -16px 28px; padding: 12px 16px; background: color-mix(in srgb, var(--bg) 92%, transparent); border-bottom: 1px solid var(--line); backdrop-filter: blur(12px); }
    .tag-nav a { white-space: nowrap; border: 1px solid var(--line); border-radius: 999px; padding: 7px 12px; color: var(--muted); text-decoration: none; font-size: 13px; font-weight: 700; }
    .tag-nav a:focus-visible, .button:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
    .tag-section { scroll-margin-top: 72px; display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: 24px; padding: 32px 0; border-top: 1px solid var(--line); }
    .section-heading { position: sticky; top: 72px; align-self: start; }
    .endpoint-list { display: grid; gap: 12px; }
    .endpoint-card { border: 1px solid var(--line); border-radius: 8px; background: var(--panel); padding: 18px; box-shadow: var(--shadow); }
    .endpoint-line { display: flex; align-items: center; gap: 10px; min-width: 0; flex-wrap: wrap; }
    code { border-radius: 5px; background: var(--code); padding: 4px 7px; color: var(--text); font-size: 13px; overflow-wrap: anywhere; }
    .method { border-radius: 4px; padding: 4px 7px; font-size: 12px; font-weight: 900; color: var(--accent-text); background: var(--accent); }
    .auth-badge { margin-left: auto; border: 1px solid var(--line); border-radius: 999px; padding: 4px 8px; color: var(--muted); font-size: 12px; font-weight: 800; }
    .auth-public { color: var(--accent); }
    .response-list { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
    .response-list span { border: 1px solid var(--line); border-radius: 999px; padding: 5px 9px; color: var(--muted); font-size: 12px; }
    .response-list strong { color: var(--text); }
    @media (max-width: 820px) { .shell { width: min(100% - 24px, 1120px); padding-top: 28px; } .hero, .tag-section { grid-template-columns: 1fr; } .hero-actions { justify-content: flex-start; } .summary { grid-template-columns: 1fr; } .section-heading { position: static; } }
  </style>
</head>
<body>
  <main class="shell">
    <header class="hero">
      <div>
        <p class="eyebrow">OpenAPI 3.1 reference</p>
        <h1>${pageTitle}</h1>
        <p>${escapeHtml(spec.info.description)}</p>
      </div>
      <div class="hero-actions">
        <a class="button button-primary" href="${jsonHref}">Download JSON</a>
        <a class="button" href="/login">Open Demo</a>
      </div>
    </header>
    <section class="summary" aria-label="API summary">
      <div class="metric"><strong>${endpointCount}</strong><span>Documented endpoints</span></div>
      <div class="metric"><strong>${groups.length}</strong><span>Functional areas</span></div>
      <div class="metric"><strong>${escapeHtml(spec.info.version)}</strong><span>Template API version</span></div>
    </section>
    <nav class="tag-nav" aria-label="API sections">${navHtml}
    </nav>
    ${groupsHtml}
  </main>
</body>
</html>`;
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const format = url.searchParams.get('format');
  const nonce = request.headers.get('x-nonce');
  const nonceAttr = nonce ? ` nonce="${escapeHtmlAttr(nonce)}"` : '';

  // Derive server URL from request origin so it's always accurate
  const origin = process.env.NEXT_PUBLIC_APP_URL || url.origin;
  const spec = { ...openApiSpec, servers: [{ url: origin, description: 'Current environment' }] };

  if (format === 'json') {
    return NextResponse.json(spec);
  }

  return new Response(renderApiDocsPage(spec, nonceAttr), {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
