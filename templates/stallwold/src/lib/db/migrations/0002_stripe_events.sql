CREATE TABLE IF NOT EXISTS "stripe_events" (
  "event_id" text PRIMARY KEY NOT NULL,
  "event_type" varchar(100) NOT NULL,
  "received_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_stripe_events_received" ON "stripe_events" ("received_at");
