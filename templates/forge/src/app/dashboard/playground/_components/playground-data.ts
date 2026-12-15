/* DEMO_CONTENT */

export const ENDPOINTS = [
  {
    group: "Events",
    items: [
      { method: "GET", path: "/v1/events", label: "List events" },
      { method: "POST", path: "/v1/events", label: "Create event" },
      { method: "GET", path: "/v1/events/:id", label: "Get event" },
      { method: "DELETE", path: "/v1/events/:id", label: "Delete event" },
    ],
  },
  {
    group: "API Keys",
    items: [
      { method: "GET", path: "/v1/keys", label: "List keys" },
      { method: "POST", path: "/v1/keys", label: "Create key" },
      { method: "DELETE", path: "/v1/keys/:id", label: "Revoke key" },
    ],
  },
  {
    group: "Webhooks",
    items: [
      { method: "GET", path: "/v1/webhooks", label: "List webhooks" },
      { method: "POST", path: "/v1/webhooks", label: "Create webhook" },
      { method: "POST", path: "/v1/webhooks/:id/test", label: "Test webhook" },
    ],
  },
  {
    group: "Analytics",
    items: [
      { method: "GET", path: "/v1/analytics/summary", label: "Usage summary" },
      { method: "GET", path: "/v1/analytics/timeseries", label: "Time series" },
    ],
  },
] as const;

export const METHOD_COLORS: Record<string, string> = {
  GET: "text-[var(--status-success)] bg-[var(--status-success)]/10",
  POST: "text-[var(--brand-accent-text)] bg-[var(--brand-accent)]/10",
  PUT: "text-[var(--status-warning)] bg-[var(--status-warning)]/10",
  PATCH: "text-[var(--accent-violet)] bg-[var(--accent-violet)]/10",
  DELETE: "text-[var(--status-error)] bg-[var(--status-error)]/10",
};

/* ── Per-endpoint request/response data ─────────────────────────────── */

export interface EndpointData {
  headers: string;
  body: string | null;
  response: string;
  status: string;
  latency: string;
}
export const ENDPOINT_DATA: Record<string, EndpointData> = {
  "GET /v1/events": {
    headers: `{
  "Authorization": "Bearer fk_live_****7f3a",
  "Accept": "application/json"
}`,
    body: null,
    response: `{
  "object": "list",
  "data": [
    { "id": "evt_3k8m2n", "type": "user.created", "created": 1744275600 },
    { "id": "evt_9j4p1q", "type": "invoice.paid", "created": 1744272000 },
    { "id": "evt_5r2w8x", "type": "webhook.sent", "created": 1744268400 }
  ],
  "has_more": true,
  "total_count": 1284
}`,
    status: "200 OK",
    latency: "89ms",
  },
  "POST /v1/events": {
    headers: `{
  "Authorization": "Bearer fk_live_****7f3a",
  "Content-Type": "application/json",
  "Idempotency-Key": "idk_a1b2c3d4"
}`,
    body: `{
  "type": "user.created",
  "data": {
    "id": "usr_2x9f4k",
    "email": "dev@example.com",
    "created_at": "2026-04-10T09:00:00Z"
  }
}`,
    response: `{
  "id": "evt_3k8m2n",
  "object": "event",
  "type": "user.created",
  "created": 1744275600,
  "data": {
    "id": "usr_2x9f4k",
    "email": "dev@example.com"
  },
  "request": { "id": "req_8f4a2b1c", "idempotency_key": "idk_a1b2c3d4" }
}`,
    status: "201 Created",
    latency: "142ms",
  },
  "GET /v1/events/:id": {
    headers: `{
  "Authorization": "Bearer fk_live_****7f3a",
  "Accept": "application/json"
}`,
    body: null,
    response: `{
  "id": "evt_3k8m2n",
  "object": "event",
  "type": "user.created",
  "created": 1744275600,
  "data": { "id": "usr_2x9f4k", "email": "dev@example.com" }
}`,
    status: "200 OK",
    latency: "34ms",
  },
  "DELETE /v1/events/:id": {
    headers: `{
  "Authorization": "Bearer fk_live_****7f3a"
}`,
    body: null,
    response: `{
  "id": "evt_3k8m2n",
  "object": "event",
  "deleted": true
}`,
    status: "200 OK",
    latency: "67ms",
  },
  "GET /v1/keys": {
    headers: `{
  "Authorization": "Bearer fk_live_****7f3a",
  "Accept": "application/json"
}`,
    body: null,
    response: `{
  "object": "list",
  "data": [
    { "id": "key_8f2a", "name": "Production", "prefix": "fk_live_", "scopes": ["read", "write"], "created": 1743670800 },
    { "id": "key_3j9k", "name": "Staging", "prefix": "fk_test_", "scopes": ["read"], "created": 1743584400 }
  ]
}`,
    status: "200 OK",
    latency: "52ms",
  },
  "POST /v1/keys": {
    headers: `{
  "Authorization": "Bearer fk_live_****7f3a",
  "Content-Type": "application/json"
}`,
    body: `{
  "name": "CI Pipeline",
  "scopes": ["read", "write"],
  "expires_at": "2027-01-01T00:00:00Z"
}`,
    response: `{
  "id": "key_7m4n",
  "object": "api_key",
  "name": "CI Pipeline",
  "key": "fk_live_4f8a2b1c",
  "scopes": ["read", "write"],
  "expires_at": "2027-01-01T00:00:00Z",
  "created": 1744275600
}`,
    status: "201 Created",
    latency: "118ms",
  },
  "DELETE /v1/keys/:id": {
    headers: `{
  "Authorization": "Bearer fk_live_****7f3a"
}`,
    body: null,
    response: `{
  "id": "key_8f2a",
  "object": "api_key",
  "deleted": true
}`,
    status: "200 OK",
    latency: "45ms",
  },
  "GET /v1/webhooks": {
    headers: `{
  "Authorization": "Bearer fk_live_****7f3a",
  "Accept": "application/json"
}`,
    body: null,
    response: `{
  "object": "list",
  "data": [
    { "id": "wh_2k8m", "url": "https://api.example.com/hooks", "events": ["user.*"], "active": true },
    { "id": "wh_5n3p", "url": "https://hooks.example-service.com/services/T0/B0/xxx", "events": ["invoice.paid"], "active": true }
  ]
}`,
    status: "200 OK",
    latency: "61ms",
  },
  "POST /v1/webhooks": {
    headers: `{
  "Authorization": "Bearer fk_live_****7f3a",
  "Content-Type": "application/json"
}`,
    body: `{
  "url": "https://api.example.com/hooks",
  "events": ["user.created", "user.deleted"],
  "secret": "whsec_7f4c2a9e1b5d"
}`,
    response: `{
  "id": "wh_9x4z",
  "object": "webhook",
  "url": "https://api.example.com/hooks",
  "events": ["user.created", "user.deleted"],
  "secret": "whsec_****1b5d",
  "active": true,
  "created": 1744275600
}`,
    status: "201 Created",
    latency: "95ms",
  },
  "POST /v1/webhooks/:id/test": {
    headers: `{
  "Authorization": "Bearer fk_live_****7f3a"
}`,
    body: `{
  "event_type": "user.created"
}`,
    response: `{
  "id": "whd_3k8m",
  "object": "webhook_delivery",
  "webhook_id": "wh_2k8m",
  "status": "success",
  "response_code": 200,
  "duration_ms": 234,
  "delivered_at": "2026-04-10T09:15:00Z"
}`,
    status: "200 OK",
    latency: "312ms",
  },
  "GET /v1/analytics/summary": {
    headers: `{
  "Authorization": "Bearer fk_live_****7f3a",
  "Accept": "application/json"
}`,
    body: null,
    response: `{
  "object": "analytics_summary",
  "period": "last_7d",
  "total_requests": 1247832,
  "error_rate": 0.004,
  "p50_latency_ms": 18,
  "p95_latency_ms": 61,
  "p99_latency_ms": 142,
  "top_endpoint": "POST /v1/events"
}`,
    status: "200 OK",
    latency: "78ms",
  },
  "GET /v1/analytics/timeseries": {
    headers: `{
  "Authorization": "Bearer fk_live_****7f3a",
  "Accept": "application/json"
}`,
    body: null,
    response: `{
  "object": "timeseries",
  "granularity": "hour",
  "data": [
    { "timestamp": "2026-04-10T00:00:00Z", "requests": 42180, "errors": 168 },
    { "timestamp": "2026-04-10T01:00:00Z", "requests": 38420, "errors": 142 },
    { "timestamp": "2026-04-10T02:00:00Z", "requests": 31200, "errors": 94 }
  ]
}`,
    status: "200 OK",
    latency: "156ms",
  },
};

export function getEndpointData(method: string, path: string): EndpointData {
  return (
    ENDPOINT_DATA[`${method} ${path}`] ?? {
      headers: `{\n  "Authorization": "Bearer fk_live_****7f3a"\n}`,
      body: method === "GET" || method === "DELETE" ? null : `{\n  \n}`,
      response: `{ "message": "OK" }`,
      status: "200 OK",
      latency: "50ms",
    }
  );
}
