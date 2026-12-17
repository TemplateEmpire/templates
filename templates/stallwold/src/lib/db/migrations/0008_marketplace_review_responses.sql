ALTER TABLE "marketplace_reviews"
  ADD COLUMN "seller_response" text,
  ADD COLUMN "seller_responded_at" timestamp with time zone;
