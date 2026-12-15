/* DEMO_CONTENT */
/*
 * Demo API keys + scopes shown in the dashboard before a developer generates
 * their own. Prefix is interpolated from SITE_CONFIG.slug (a sanitised
 * lowercase ASCII identifier, NOT the display name) so a rebrand cascades
 * to these placeholder keys without producing invalid keys for multi-word
 * or non-ASCII brand names. The random tails are illustrative only. They
 * do not authenticate anything.
 */
import { SITE_CONFIG } from "@/lib/site-config";

export const SCOPE_OPTIONS = ["read", "write", "models", "admin"] as const;
export type Scope = (typeof SCOPE_OPTIONS)[number];

export interface ApiKey {
  id: number;
  name: string;
  key: string;
  created: string;
  lastUsed: string;
  requests: string;
  scopes: Scope[];
  active: boolean;
}

const KEY_PREFIX = `tmpl_${SITE_CONFIG.slug}_`;

export const INITIAL_KEYS: ApiKey[] = [
  {
    id: 1,
    name: "Production",
    key: `${KEY_PREFIX}prod-xK9mP2vRqL8nW4jY6cZ3aE5tD1fB7gH0`,
    created: "Jan 15, 2025",
    lastUsed: "2 min ago",
    requests: "12,431",
    scopes: ["read", "write", "models"],
    active: true,
  },
  {
    id: 2,
    name: "Development",
    key: `${KEY_PREFIX}dev-uN3sQ7wX1mV5kA9oC6rJ4bT8iG2lF0eD`,
    created: "Feb 1, 2025",
    lastUsed: "1 day ago",
    requests: "3,218",
    scopes: ["read", "write"],
    active: true,
  },
  {
    id: 3,
    name: "CI/CD Pipeline",
    key: `${KEY_PREFIX}ci-yH6dM0nB4pS8wE2tU9vA3kX7cR1lQ5jF`,
    created: "Feb 20, 2025",
    lastUsed: "12 min ago",
    requests: "8,742",
    scopes: ["read", "models"],
    active: true,
  },
  {
    id: 4,
    name: "Analytics Service",
    key: `${KEY_PREFIX}anl-fP5wK2mT9sX4bR8jN1vD6uA3cH7eQ0gL`,
    created: "Mar 1, 2025",
    lastUsed: "Never",
    requests: "0",
    scopes: ["read"],
    active: false,
  },
];

export const SCOPE_COLORS: Record<Scope, string> = {
  read: "bg-severity-info/10 text-severity-info",
  write: "bg-severity-success/10 text-severity-success",
  models: "bg-[var(--model-violet)]/10 text-[var(--model-violet)]",
  admin: "bg-severity-warning/10 text-severity-warning",
};

export function maskKey(key: string): string {
  // A key shorter than the shown window (first 14 + last 4) would be revealed in full,
  // so mask it entirely; only keys long enough to keep a hidden middle show their edges.
  if (key.length <= 18) return "\u2022".repeat(16);
  return key.slice(0, 14) + "\u2022".repeat(20) + key.slice(-4);
}
