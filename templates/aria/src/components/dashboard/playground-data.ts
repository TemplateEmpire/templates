/* DEMO_CONTENT */
/*
 * Demo seed data for the API playground: synthetic requests, responses,
 * and code samples. Replace with your own prompts, models, and API shape.
 */
/* ── Playground page constants ────────────────────────────────────── */

import { SITE_CONFIG } from "@/lib/site-config";

export const ENDPOINTS = [
  { method: "POST", path: "/v1/chat/completions", label: "Chat Completions" },
  { method: "POST", path: "/v1/embeddings", label: "Embeddings" },
  { method: "POST", path: "/v1/images/generate", label: "Image Generation" },
  { method: "GET", path: "/v1/models", label: "List Models" },
  { method: "POST", path: "/v1/audio/transcriptions", label: "Audio Transcription" },
  { method: "DELETE", path: "/v1/fine-tunes/{id}", label: "Cancel Fine-tune" },
] as const;

export const METHODS_COLOR: Record<string, string> = {
  GET: "text-severity-success bg-severity-success/10",
  POST: "text-severity-info bg-severity-info/10",
  PUT: "text-severity-warning bg-severity-warning/10",
  DELETE: "text-severity-error bg-severity-error/10",
  PATCH: "text-[var(--model-violet)] bg-[var(--model-violet)]/10",
};

export const CODE_LANGS = ["curl", "python", "node", "ruby"] as const;
export type CodeLang = (typeof CODE_LANGS)[number];

export const SAMPLE_REQUEST = `{
  "model": "provider-a-large",
  "messages": [
    {
      "role": "system",
      "content": "You are a helpful assistant."
    },
    {
      "role": "user",
      "content": "Explain quantum computing in simple terms."
    }
  ],
  "temperature": 0.7,
  "max_tokens": 512
}`;

export const SAMPLE_RESPONSE = `{
  "id": "chatcmpl-9a8b7c6d5e4f3g2h1",
  "object": "chat.completion",
  "created": 1709568000,
  "model": "provider-a-large-2026-01-01",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "Imagine a regular computer is like a light switch: it can only be ON or OFF (1 or 0). A quantum computer uses 'qubits' that can be ON, OFF, or both at the same time (called superposition).\\n\\nThis means quantum computers can explore many possible solutions simultaneously, making them incredibly fast for certain problems like:\\n\\n• Breaking encryption codes\\n• Simulating molecules for drug discovery\\n• Optimizing complex logistics\\n\\nThink of it like reading a book: a regular computer reads one page at a time, while a quantum computer reads all pages at once."
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 28,
    "completion_tokens": 147,
    "total_tokens": 175
  }
}`;

export const CODE_SNIPPETS: Record<CodeLang, string> = {
  curl: `curl -X POST ${SITE_CONFIG.api.baseUrl}/chat/completions \\
  -H "Authorization: Bearer tmpl_${SITE_CONFIG.slug}_***" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "provider-a-large",
    "messages": [
      {"role": "system", "content": "You are a helpful assistant."},
      {"role": "user", "content": "Explain quantum computing in simple terms."}
    ],
    "temperature": 0.7,
    "max_tokens": 512
  }'`,
  python: `import requests

response = requests.post(
    "${SITE_CONFIG.api.baseUrl}/chat/completions",
    headers={
        "Authorization": "Bearer tmpl_${SITE_CONFIG.slug}_***",
        "Content-Type": "application/json",
    },
    json={
        "model": "provider-a-large",
        "messages": [
            {"role": "system", "content": "You are a helpful assistant."},
            {"role": "user", "content": "Explain quantum computing in simple terms."},
        ],
        "temperature": 0.7,
        "max_tokens": 512,
    },
)

print(response.json())`,
  node: `const response = await fetch(
  "${SITE_CONFIG.api.baseUrl}/chat/completions",
  {
    method: "POST",
    headers: {
      "Authorization": "Bearer tmpl_${SITE_CONFIG.slug}_***",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "provider-a-large",
      messages: [
        { role: "system", content: "You are a helpful assistant." },
        { role: "user", content: "Explain quantum computing in simple terms." },
      ],
      temperature: 0.7,
      max_tokens: 512,
    }),
  }
);

const data = await response.json();
return data;`,
  ruby: `require "net/http"
require "json"

uri = URI("${SITE_CONFIG.api.baseUrl}/chat/completions")
http = Net::HTTP.new(uri.host, uri.port)
http.use_ssl = true

request = Net::HTTP::Post.new(uri)
request["Authorization"] = "Bearer tmpl_${SITE_CONFIG.slug}_***"
request["Content-Type"] = "application/json"
request.body = {
  model: "provider-a-large",
  messages: [
    { role: "system", content: "You are a helpful assistant." },
    { role: "user", content: "Explain quantum computing in simple terms." }
  ],
  temperature: 0.7,
  max_tokens: 512
}.to_json

response = http.request(request)
puts JSON.parse(response.body)`,
};

export const SAVED_REQUESTS = [
  { id: 1, name: "Basic chat completion", endpoint: "/v1/chat/completions", method: "POST" as const, time: "2h ago" },
  { id: 2, name: "Embed product descriptions", endpoint: "/v1/embeddings", method: "POST" as const, time: "1d ago" },
  { id: 3, name: "List available models", endpoint: "/v1/models", method: "GET" as const, time: "3d ago" },
];
