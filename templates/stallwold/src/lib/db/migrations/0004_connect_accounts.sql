CREATE TABLE IF NOT EXISTS "connect_accounts" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL,
  "stripe_account_id" varchar(255) NOT NULL,
  "charges_enabled" boolean NOT NULL DEFAULT false,
  "payouts_enabled" boolean NOT NULL DEFAULT false,
  "details_submitted" boolean NOT NULL DEFAULT false,
  "country" varchar(2) NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL,
  CONSTRAINT "connect_accounts_user_id_unique" UNIQUE ("user_id"),
  CONSTRAINT "connect_accounts_stripe_account_id_unique" UNIQUE ("stripe_account_id")
);
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "connect_accounts"
    ADD CONSTRAINT "connect_accounts_user_id_users_id_fk"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_connect_accounts_stripe_account" ON "connect_accounts" ("stripe_account_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_connect_accounts_charges_enabled" ON "connect_accounts" ("charges_enabled");
