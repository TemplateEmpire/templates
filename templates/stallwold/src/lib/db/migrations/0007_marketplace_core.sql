CREATE TABLE "marketplace_sellers" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL,
  "store_name" varchar(120) NOT NULL,
  "slug" varchar(140) NOT NULL,
  "tagline" varchar(180),
  "bio" text,
  "status" varchar(24) DEFAULT 'active' NOT NULL,
  "payout_status" varchar(32) DEFAULT 'ready' NOT NULL,
  "commission_rate_bps" integer DEFAULT 1200 NOT NULL,
  "stripe_account_id" varchar(255),
  "rating_average" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL,
  CONSTRAINT "marketplace_sellers_user_id_unique" UNIQUE("user_id"),
  CONSTRAINT "marketplace_sellers_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "marketplace_categories" (
  "id" text PRIMARY KEY NOT NULL,
  "name" varchar(80) NOT NULL,
  "slug" varchar(100) NOT NULL,
  "description" text,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "featured" boolean DEFAULT false NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  CONSTRAINT "marketplace_categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "marketplace_products" (
  "id" text PRIMARY KEY NOT NULL,
  "seller_id" text NOT NULL,
  "category_id" text,
  "title" varchar(160) NOT NULL,
  "slug" varchar(180) NOT NULL,
  "description" text,
  "status" varchar(24) DEFAULT 'draft' NOT NULL,
  "price_cents" integer NOT NULL,
  "compare_at_cents" integer,
  "currency" varchar(3) DEFAULT 'usd' NOT NULL,
  "stock_quantity" integer DEFAULT 0 NOT NULL,
  "reserved_quantity" integer DEFAULT 0 NOT NULL,
  "rating_average" integer DEFAULT 0 NOT NULL,
  "review_count" integer DEFAULT 0 NOT NULL,
  "featured" boolean DEFAULT false NOT NULL,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL,
  CONSTRAINT "marketplace_products_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "marketplace_product_variants" (
  "id" text PRIMARY KEY NOT NULL,
  "product_id" text NOT NULL,
  "name" varchar(120) NOT NULL,
  "sku" varchar(80) NOT NULL,
  "price_cents" integer,
  "stock_quantity" integer DEFAULT 0 NOT NULL,
  "active" boolean DEFAULT true NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL,
  CONSTRAINT "marketplace_product_variants_sku_unique" UNIQUE("sku")
);
--> statement-breakpoint
CREATE TABLE "marketplace_product_images" (
  "id" text PRIMARY KEY NOT NULL,
  "product_id" text NOT NULL,
  "url" text NOT NULL,
  "alt" varchar(180) NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "marketplace_orders" (
  "id" text PRIMARY KEY NOT NULL,
  "buyer_user_id" text,
  "order_number" varchar(40) NOT NULL,
  "status" varchar(24) DEFAULT 'pending' NOT NULL,
  "payment_status" varchar(24) DEFAULT 'unpaid' NOT NULL,
  "subtotal_cents" integer NOT NULL,
  "platform_fee_cents" integer DEFAULT 0 NOT NULL,
  "total_cents" integer NOT NULL,
  "currency" varchar(3) DEFAULT 'usd' NOT NULL,
  "buyer_email" varchar(255) NOT NULL,
  "buyer_name" varchar(120),
  "shipping_city" varchar(120),
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL,
  CONSTRAINT "marketplace_orders_order_number_unique" UNIQUE("order_number")
);
--> statement-breakpoint
CREATE TABLE "marketplace_order_items" (
  "id" text PRIMARY KEY NOT NULL,
  "order_id" text NOT NULL,
  "seller_id" text NOT NULL,
  "product_id" text NOT NULL,
  "variant_id" text,
  "product_title" varchar(160) NOT NULL,
  "quantity" integer NOT NULL,
  "unit_price_cents" integer NOT NULL,
  "total_cents" integer NOT NULL,
  "fulfillment_status" varchar(24) DEFAULT 'queued' NOT NULL,
  "created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "marketplace_reviews" (
  "id" text PRIMARY KEY NOT NULL,
  "product_id" text NOT NULL,
  "seller_id" text NOT NULL,
  "user_id" text,
  "rating" integer NOT NULL,
  "title" varchar(140) NOT NULL,
  "body" text,
  "status" varchar(24) DEFAULT 'published' NOT NULL,
  "created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "marketplace_commissions" (
  "id" text PRIMARY KEY NOT NULL,
  "seller_id" text NOT NULL,
  "order_item_id" text,
  "amount_cents" integer NOT NULL,
  "currency" varchar(3) DEFAULT 'usd' NOT NULL,
  "status" varchar(24) DEFAULT 'pending' NOT NULL,
  "payout_reference" varchar(120),
  "created_at" timestamp with time zone NOT NULL,
  "paid_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "marketplace_sellers" ADD CONSTRAINT "marketplace_sellers_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "marketplace_products" ADD CONSTRAINT "marketplace_products_seller_id_marketplace_sellers_id_fk" FOREIGN KEY ("seller_id") REFERENCES "public"."marketplace_sellers"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "marketplace_products" ADD CONSTRAINT "marketplace_products_category_id_marketplace_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."marketplace_categories"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "marketplace_product_variants" ADD CONSTRAINT "mp_variants_product_fk" FOREIGN KEY ("product_id") REFERENCES "public"."marketplace_products"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "marketplace_product_images" ADD CONSTRAINT "mp_images_product_fk" FOREIGN KEY ("product_id") REFERENCES "public"."marketplace_products"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "marketplace_orders" ADD CONSTRAINT "marketplace_orders_buyer_user_id_users_id_fk" FOREIGN KEY ("buyer_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "marketplace_order_items" ADD CONSTRAINT "marketplace_order_items_order_id_marketplace_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."marketplace_orders"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "marketplace_order_items" ADD CONSTRAINT "marketplace_order_items_seller_id_marketplace_sellers_id_fk" FOREIGN KEY ("seller_id") REFERENCES "public"."marketplace_sellers"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "marketplace_order_items" ADD CONSTRAINT "marketplace_order_items_product_id_marketplace_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."marketplace_products"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "marketplace_order_items" ADD CONSTRAINT "mp_order_items_variant_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."marketplace_product_variants"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "marketplace_reviews" ADD CONSTRAINT "marketplace_reviews_product_id_marketplace_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."marketplace_products"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "marketplace_reviews" ADD CONSTRAINT "marketplace_reviews_seller_id_marketplace_sellers_id_fk" FOREIGN KEY ("seller_id") REFERENCES "public"."marketplace_sellers"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "marketplace_reviews" ADD CONSTRAINT "marketplace_reviews_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "marketplace_commissions" ADD CONSTRAINT "marketplace_commissions_seller_id_marketplace_sellers_id_fk" FOREIGN KEY ("seller_id") REFERENCES "public"."marketplace_sellers"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "marketplace_commissions" ADD CONSTRAINT "mp_commissions_order_item_fk" FOREIGN KEY ("order_item_id") REFERENCES "public"."marketplace_order_items"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "idx_marketplace_sellers_user" ON "marketplace_sellers" USING btree ("user_id");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_sellers_status" ON "marketplace_sellers" USING btree ("status");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_sellers_slug" ON "marketplace_sellers" USING btree ("slug");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_categories_sort" ON "marketplace_categories" USING btree ("sort_order");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_categories_featured" ON "marketplace_categories" USING btree ("featured");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_products_seller" ON "marketplace_products" USING btree ("seller_id");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_products_category" ON "marketplace_products" USING btree ("category_id");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_products_status_featured" ON "marketplace_products" USING btree ("status","featured");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_products_slug" ON "marketplace_products" USING btree ("slug");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_variants_product" ON "marketplace_product_variants" USING btree ("product_id");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_variants_active" ON "marketplace_product_variants" USING btree ("active");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_images_product_sort" ON "marketplace_product_images" USING btree ("product_id","sort_order");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_orders_buyer" ON "marketplace_orders" USING btree ("buyer_user_id");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_orders_status_created" ON "marketplace_orders" USING btree ("status","created_at");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_orders_number" ON "marketplace_orders" USING btree ("order_number");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_order_items_order" ON "marketplace_order_items" USING btree ("order_id");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_order_items_seller" ON "marketplace_order_items" USING btree ("seller_id");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_order_items_product" ON "marketplace_order_items" USING btree ("product_id");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_reviews_product" ON "marketplace_reviews" USING btree ("product_id");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_reviews_seller" ON "marketplace_reviews" USING btree ("seller_id");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_reviews_status" ON "marketplace_reviews" USING btree ("status");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_commissions_seller" ON "marketplace_commissions" USING btree ("seller_id");
--> statement-breakpoint
CREATE INDEX "idx_marketplace_commissions_status" ON "marketplace_commissions" USING btree ("status");
