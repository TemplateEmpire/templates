-- Fix rate_limits.window_start_ms int overflow.
-- Stores Date.now() (~1.78e12 today) which exceeds int4 (max 2.15e9).
-- Symptom pre-fix: every rate-limit insert threw "integer out of range",
-- silently swallowed by the try/catch fallback → DB-backed limiter
-- non-functional → brute-force protection bypassable in multi-worker deploys.

ALTER TABLE "rate_limits"
  ALTER COLUMN "window_start_ms" TYPE bigint
  USING "window_start_ms"::bigint;
