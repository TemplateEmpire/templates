ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "payment_status" varchar(24) DEFAULT 'not_required' NOT NULL;
--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "payment_mode" varchar(24) DEFAULT 'none' NOT NULL;
--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "amount_due_cents" integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "amount_paid_cents" integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "stripe_checkout_session_id" varchar(255);
--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "stripe_payment_intent_id" varchar(255);
--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "refund_status" varchar(24) DEFAULT 'none' NOT NULL;
--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "refunded_at" timestamp with time zone;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_bookings_payment_status" ON "bookings" ("payment_status");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_bookings_stripe_checkout_session" ON "bookings" ("stripe_checkout_session_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_bookings_stripe_payment_intent" ON "bookings" ("stripe_payment_intent_id");
