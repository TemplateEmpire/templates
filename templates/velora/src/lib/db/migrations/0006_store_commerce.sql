CREATE TABLE IF NOT EXISTS "store_categories" (
  "id" text PRIMARY KEY NOT NULL,
  "slug" varchar(120) NOT NULL UNIQUE,
  "name" varchar(120) NOT NULL,
  "parent_id" text REFERENCES "store_categories"("id") ON DELETE set null,
  "description" text DEFAULT '' NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "store_products" (
  "id" text PRIMARY KEY NOT NULL,
  "category_id" text NOT NULL REFERENCES "store_categories"("id") ON DELETE restrict,
  "slug" varchar(160) NOT NULL UNIQUE,
  "name" varchar(180) NOT NULL,
  "description" text NOT NULL,
  "price_cents" integer NOT NULL,
  "compare_at_cents" integer,
  "stock_quantity" integer DEFAULT 0 NOT NULL,
  "status" varchar(24) DEFAULT 'draft' NOT NULL,
  "badges" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "image_tone" text DEFAULT 'from-primary/30 to-secondary/30' NOT NULL,
  "seo_title" varchar(180) NOT NULL,
  "seo_description" text NOT NULL,
  "digital_delivery" boolean DEFAULT false NOT NULL,
  "featured" boolean DEFAULT false NOT NULL,
  "popularity" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "store_product_variants" (
  "id" text PRIMARY KEY NOT NULL,
  "product_id" text NOT NULL REFERENCES "store_products"("id") ON DELETE cascade,
  "label" varchar(80) NOT NULL,
  "option" varchar(120) NOT NULL,
  "price_cents" integer NOT NULL,
  "stock" integer DEFAULT 0 NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "store_product_images" (
  "id" text PRIMARY KEY NOT NULL,
  "product_id" text NOT NULL REFERENCES "store_products"("id") ON DELETE cascade,
  "upload_id" text REFERENCES "uploads"("id") ON DELETE set null,
  "url" text NOT NULL,
  "alt_text" varchar(180) NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "store_coupons" (
  "id" text PRIMARY KEY NOT NULL,
  "code" varchar(40) NOT NULL UNIQUE,
  "type" varchar(20) NOT NULL,
  "value" integer NOT NULL,
  "min_order_cents" integer DEFAULT 0 NOT NULL,
  "max_uses" integer DEFAULT 0 NOT NULL,
  "used_count" integer DEFAULT 0 NOT NULL,
  "starts_at" timestamp with time zone NOT NULL,
  "ends_at" timestamp with time zone NOT NULL,
  "active" boolean DEFAULT true NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "store_carts" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text REFERENCES "users"("id") ON DELETE cascade,
  "guest_key" varchar(120) UNIQUE,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "store_cart_items" (
  "id" text PRIMARY KEY NOT NULL,
  "cart_id" text NOT NULL REFERENCES "store_carts"("id") ON DELETE cascade,
  "product_id" text NOT NULL REFERENCES "store_products"("id") ON DELETE cascade,
  "variant_id" text REFERENCES "store_product_variants"("id") ON DELETE set null,
  "quantity" integer DEFAULT 1 NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "store_wishlist_items" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "product_id" text NOT NULL REFERENCES "store_products"("id") ON DELETE cascade,
  "created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "store_orders" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text REFERENCES "users"("id") ON DELETE set null,
  "order_number" varchar(40) NOT NULL UNIQUE,
  "customer_email" varchar(255) NOT NULL,
  "customer_name" varchar(160) NOT NULL,
  "status" varchar(32) DEFAULT 'processing' NOT NULL,
  "subtotal_cents" integer NOT NULL,
  "discount_cents" integer DEFAULT 0 NOT NULL,
  "shipping_cents" integer DEFAULT 0 NOT NULL,
  "tax_cents" integer DEFAULT 0 NOT NULL,
  "total_cents" integer NOT NULL,
  "currency" varchar(3) DEFAULT 'USD' NOT NULL,
  "coupon_code" varchar(40),
  "stripe_checkout_session_id" varchar(255),
  "stripe_payment_intent_id" varchar(255),
  "invoice_number" varchar(60) NOT NULL,
  "invoice_pdf_url" text,
  "shipping_address" jsonb NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "store_order_items" (
  "id" text PRIMARY KEY NOT NULL,
  "order_id" text NOT NULL REFERENCES "store_orders"("id") ON DELETE cascade,
  "product_id" text REFERENCES "store_products"("id") ON DELETE set null,
  "variant_id" text REFERENCES "store_product_variants"("id") ON DELETE set null,
  "product_name" varchar(180) NOT NULL,
  "variant_label" varchar(180) NOT NULL,
  "quantity" integer NOT NULL,
  "unit_cents" integer NOT NULL,
  "line_cents" integer NOT NULL,
  "digital_delivery" boolean DEFAULT false NOT NULL,
  "created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "store_order_events" (
  "id" text PRIMARY KEY NOT NULL,
  "order_id" text NOT NULL REFERENCES "store_orders"("id") ON DELETE cascade,
  "event_type" varchar(80) NOT NULL,
  "label" text NOT NULL,
  "payload" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "store_reviews" (
  "id" text PRIMARY KEY NOT NULL,
  "product_id" text NOT NULL REFERENCES "store_products"("id") ON DELETE cascade,
  "user_id" text REFERENCES "users"("id") ON DELETE set null,
  "author" varchar(120) NOT NULL,
  "rating" integer NOT NULL,
  "body" text NOT NULL,
  "status" varchar(24) DEFAULT 'pending' NOT NULL,
  "created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_store_categories_parent" ON "store_categories" ("parent_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_store_categories_slug" ON "store_categories" ("slug");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_store_products_category" ON "store_products" ("category_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_store_products_status_created" ON "store_products" ("status", "created_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_store_products_featured" ON "store_products" ("featured");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_store_products_slug" ON "store_products" ("slug");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_store_variants_product" ON "store_product_variants" ("product_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_store_images_product" ON "store_product_images" ("product_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_store_coupons_active_window" ON "store_coupons" ("active", "starts_at", "ends_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_store_carts_user" ON "store_carts" ("user_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_store_cart_items_cart" ON "store_cart_items" ("cart_id");
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "uniq_store_wishlist_user_product" ON "store_wishlist_items" ("user_id", "product_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_store_wishlist_user" ON "store_wishlist_items" ("user_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_store_orders_user_created" ON "store_orders" ("user_id", "created_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_store_orders_status" ON "store_orders" ("status");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_store_orders_email_created" ON "store_orders" ("customer_email", "created_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_store_order_items_order" ON "store_order_items" ("order_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_store_order_events_order_created" ON "store_order_events" ("order_id", "created_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_store_reviews_product_status" ON "store_reviews" ("product_id", "status");
