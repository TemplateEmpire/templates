-- Rollback note: drop "idx_users_email_active_unique", resolve any duplicate
-- emails among soft-deleted rows, then restore the original "users_email_unique"
-- constraint if the product no longer allows active-account email reuse.
ALTER TABLE "users" DROP CONSTRAINT "users_email_unique";--> statement-breakpoint
CREATE UNIQUE INDEX "idx_users_email_active_unique" ON "users" USING btree ("email") WHERE "users"."deleted_at" is null;
