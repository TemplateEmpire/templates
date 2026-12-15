-- Rollback note: drop "idx_users_hard_delete_started_at", then drop
-- "users"."hard_delete_started_at" after confirming no cleanup worker is active.
ALTER TABLE "users" ADD COLUMN "hard_delete_started_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "idx_users_hard_delete_started_at" ON "users" USING btree ("hard_delete_started_at");
