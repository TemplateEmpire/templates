CREATE TABLE IF NOT EXISTS "booking_services" (
  "id" text PRIMARY KEY NOT NULL,
  "slug" varchar(120) NOT NULL UNIQUE,
  "name" varchar(160) NOT NULL,
  "description" text NOT NULL,
  "duration_minutes" integer NOT NULL,
  "price_cents" integer DEFAULT 0 NOT NULL,
  "buffer_minutes" integer DEFAULT 0 NOT NULL,
  "lead_time_hours" integer DEFAULT 0 NOT NULL,
  "category" varchar(40) NOT NULL,
  "active" boolean DEFAULT true NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "booking_availability_rules" (
  "id" text PRIMARY KEY NOT NULL,
  "service_id" text NOT NULL REFERENCES "booking_services"("id") ON DELETE cascade,
  "weekday" integer NOT NULL,
  "starts_minute" integer NOT NULL,
  "ends_minute" integer NOT NULL,
  "timezone" varchar(80) NOT NULL,
  "max_bookings" integer DEFAULT 8 NOT NULL,
  "active" boolean DEFAULT true NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "booking_blocked_dates" (
  "id" text PRIMARY KEY NOT NULL,
  "service_id" text REFERENCES "booking_services"("id") ON DELETE cascade,
  "date" varchar(10) NOT NULL,
  "reason" text NOT NULL,
  "created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "booking_slots" (
  "id" text PRIMARY KEY NOT NULL,
  "service_id" text NOT NULL REFERENCES "booking_services"("id") ON DELETE cascade,
  "date" varchar(10) NOT NULL,
  "starts_at" timestamp with time zone NOT NULL,
  "ends_at" timestamp with time zone NOT NULL,
  "local_time" varchar(10) NOT NULL,
  "timezone" varchar(80) NOT NULL,
  "status" varchar(20) DEFAULT 'available' NOT NULL,
  "room" varchar(120) NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "bookings" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text REFERENCES "users"("id") ON DELETE set null,
  "service_id" text NOT NULL REFERENCES "booking_services"("id") ON DELETE restrict,
  "slot_id" text NOT NULL REFERENCES "booking_slots"("id") ON DELETE restrict UNIQUE,
  "customer_name" varchar(160) NOT NULL,
  "customer_email" varchar(255) NOT NULL,
  "customer_phone" varchar(40),
  "starts_at" timestamp with time zone NOT NULL,
  "ends_at" timestamp with time zone NOT NULL,
  "timezone" varchar(80) NOT NULL,
  "status" varchar(24) DEFAULT 'pending' NOT NULL,
  "customer_notes" text,
  "cancellation_reason" text,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "booking_notes" (
  "id" text PRIMARY KEY NOT NULL,
  "booking_id" text NOT NULL REFERENCES "bookings"("id") ON DELETE cascade,
  "user_id" text REFERENCES "users"("id") ON DELETE set null,
  "note" text NOT NULL,
  "created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "booking_reminders" (
  "id" text PRIMARY KEY NOT NULL,
  "booking_id" text NOT NULL REFERENCES "bookings"("id") ON DELETE cascade,
  "reminder_type" varchar(40) NOT NULL,
  "scheduled_for" timestamp with time zone NOT NULL,
  "status" varchar(24) DEFAULT 'queued' NOT NULL,
  "sent_at" timestamp with time zone,
  "created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_booking_services_active_sort" ON "booking_services" ("active", "sort_order");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_booking_services_slug" ON "booking_services" ("slug");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_booking_availability_service_weekday" ON "booking_availability_rules" ("service_id", "weekday");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_booking_blocked_dates_date" ON "booking_blocked_dates" ("date");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_booking_blocked_dates_service" ON "booking_blocked_dates" ("service_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_booking_slots_service_starts" ON "booking_slots" ("service_id", "starts_at", "id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_booking_slots_date_status" ON "booking_slots" ("date", "status");
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "uniq_booking_slot_room_start" ON "booking_slots" ("room", "starts_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_bookings_user_starts" ON "bookings" ("user_id", "starts_at", "id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_bookings_service_starts" ON "bookings" ("service_id", "starts_at", "id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_bookings_email_starts" ON "bookings" ("customer_email", "starts_at", "id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_bookings_status" ON "bookings" ("status");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_booking_notes_booking_created" ON "booking_notes" ("booking_id", "created_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_booking_reminders_due" ON "booking_reminders" ("status", "scheduled_for");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_booking_reminders_booking" ON "booking_reminders" ("booking_id");
