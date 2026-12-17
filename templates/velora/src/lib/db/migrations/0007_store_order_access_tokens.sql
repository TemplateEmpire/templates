ALTER TABLE "store_orders"
  ADD COLUMN IF NOT EXISTS "order_access_token_hash" varchar(255);
--> statement-breakpoint
UPDATE "store_orders"
SET "order_access_token_hash" = md5("id" || ':' || "customer_email")
WHERE "order_access_token_hash" IS NULL;
--> statement-breakpoint
ALTER TABLE "store_orders"
  ALTER COLUMN "order_access_token_hash" SET NOT NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_store_orders_access_token_hash"
  ON "store_orders" ("order_access_token_hash");
