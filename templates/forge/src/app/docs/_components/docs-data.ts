/* DEMO_CONTENT */
import { Book, Code, Key, Webhook, Terminal, Settings } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

const SDK_PACKAGE = SITE_CONFIG.api.sdkPackage;
const CLI_COMMAND = SITE_CONFIG.api.cliCommand;
const CLIENT_NAME = SITE_CONFIG.api.cliCommand;

export const DOC_SECTIONS = [
  {
    icon: Book,
    title: "Getting Started",
    articles: [
      { slug: "quickstart", label: "Quickstart" },
      { slug: "authentication", label: "Authentication" },
      { slug: "request-logs", label: "Request Logs" },
      { slug: "error-handling", label: "Error Handling" },
      { slug: "rate-limits", label: "Rate Limits" },
    ],
  },
  {
    icon: Code,
    title: "API Reference",
    articles: [
      { slug: "rest-api", label: "REST API" },
      { slug: "schema-reference", label: "Schema Reference" },
      { slug: "api-playground", label: "API Playground" },
      { slug: "pagination", label: "Pagination" },
      { slug: "filtering", label: "Filtering" },
    ],
  },
  {
    icon: Terminal,
    title: "CLI & SDKs",
    articles: [
      { slug: "typescript-sdk", label: "TypeScript SDK" },
      { slug: "python-sdk", label: "Python SDK" },
      { slug: "go-sdk", label: "Go SDK" },
      { slug: "cli-reference", label: "CLI Reference" },
    ],
  },
  {
    icon: Webhook,
    title: "Webhooks",
    articles: [
      { slug: "event-types", label: "Event Types" },
      { slug: "signature-verification", label: "Signature Verification" },
      { slug: "retry-policy", label: "Retry Policy" },
      { slug: "testing", label: "Testing" },
    ],
  },
  {
    icon: Key,
    title: "Authentication",
    articles: [
      { slug: "api-keys", label: "API Keys" },
      { slug: "scopes", label: "Scopes" },
      { slug: "audit-logs", label: "Audit Logs" },
    ],
  },
  {
    icon: Settings,
    title: "Infrastructure",
    articles: [
      { slug: "edge-regions", label: "Edge Regions" },
      { slug: "custom-domains", label: "Custom Domains" },
      { slug: "monitoring", label: "Monitoring" },
      { slug: "analytics-usage", label: "Analytics & Usage" },
      { slug: "billing-plans", label: "Billing & Plans" },
      { slug: "compliance", label: "Compliance" },
    ],
  },
] as const;

export const QUICKSTART_CODE = `# Install the SDK
npm install ${SDK_PACKAGE}

# Add your API key through your own secret store

# Make your first request
npx ${CLI_COMMAND} ping`;

export const EXAMPLE_REQUEST = `import { ${SITE_CONFIG.name} } from "${SDK_PACKAGE}";

const ${CLIENT_NAME} = new ${SITE_CONFIG.name}({
  apiKey: "fk_live_a3f8b2c1",
});

// List all API keys
const keys = await ${CLIENT_NAME}.keys.list();

// Create a new webhook
const webhook = await ${CLIENT_NAME}.webhooks.create({
  url: "https://example.com/webhook",
  events: ["api.request", "key.rotated"],
});

logger.info(webhook.id); // whk_aBcDeFgH...`;

export const EXAMPLE_RESPONSE = `{
  "id": "whk_aBcDeFgH",
  "url": "https://example.com/webhook",
  "events": ["api.request", "key.rotated"],
  "status": "active",
  "created_at": "2025-01-15T09:30:00Z",
  "signing_secret": "whsec_..."
}`;

export const POPULAR_GUIDES = [
  { tag: "Tutorial", title: "Build a webhook consumer in 5 minutes" },
  { tag: "Guide", title: "Designing stable REST schemas" },
  { tag: "Tutorial", title: "Using the API Playground" },
  { tag: "Reference", title: "Rate limiting & retry strategies" },
] as const;
