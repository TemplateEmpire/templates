CREATE TABLE IF NOT EXISTS "cms_categories" (
  "id" text PRIMARY KEY NOT NULL,
  "parent_id" text,
  "name" varchar(120) NOT NULL,
  "slug" varchar(160) NOT NULL,
  "description" text,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL,
  CONSTRAINT "cms_categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "cms_tags" (
  "id" text PRIMARY KEY NOT NULL,
  "name" varchar(120) NOT NULL,
  "slug" varchar(160) NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL,
  CONSTRAINT "cms_tags_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "cms_posts" (
  "id" text PRIMARY KEY NOT NULL,
  "type" varchar(20) DEFAULT 'post' NOT NULL,
  "author_id" text,
  "category_id" text,
  "featured_image_upload_id" text,
  "title" varchar(220) NOT NULL,
  "slug" varchar(240) NOT NULL,
  "excerpt" text,
  "body_markdown" text NOT NULL,
  "body_html" text,
  "status" varchar(20) DEFAULT 'draft' NOT NULL,
  "seo_title" varchar(255),
  "seo_description" varchar(320),
  "canonical_url" text,
  "og_image_upload_id" text,
  "reading_time_minutes" integer DEFAULT 1 NOT NULL,
  "table_of_contents" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "scheduled_at" timestamp with time zone,
  "published_at" timestamp with time zone,
  "archived_at" timestamp with time zone,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL,
  CONSTRAINT "cms_posts_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "cms_post_tags" (
  "post_id" text NOT NULL,
  "tag_id" text NOT NULL,
  CONSTRAINT "cms_post_tags_post_id_tag_id_pk" PRIMARY KEY("post_id","tag_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "cms_post_revisions" (
  "id" text PRIMARY KEY NOT NULL,
  "post_id" text NOT NULL,
  "editor_id" text,
  "version" integer NOT NULL,
  "title" varchar(220) NOT NULL,
  "slug" varchar(240) NOT NULL,
  "body_markdown" text NOT NULL,
  "body_html" text,
  "status" varchar(20) NOT NULL,
  "snapshot" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "cms_comments" (
  "id" text PRIMARY KEY NOT NULL,
  "post_id" text NOT NULL,
  "user_id" text,
  "display_name" varchar(120) NOT NULL,
  "email_hash" varchar(64),
  "body" text NOT NULL,
  "status" varchar(20) DEFAULT 'pending' NOT NULL,
  "moderated_by" text,
  "moderated_at" timestamp with time zone,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "cms_media_items" (
  "id" text PRIMARY KEY NOT NULL,
  "upload_id" text NOT NULL,
  "user_id" text NOT NULL,
  "alt_text" varchar(255),
  "caption" text,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL,
  CONSTRAINT "cms_media_items_upload_id_unique" UNIQUE("upload_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "cms_post_views" (
  "id" text PRIMARY KEY NOT NULL,
  "post_id" text NOT NULL,
  "session_id_hash" varchar(64),
  "referrer" text,
  "user_agent_hash" varchar(64),
  "viewed_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "cms_categories"
    ADD CONSTRAINT "cms_categories_parent_id_cms_categories_id_fk"
    FOREIGN KEY ("parent_id") REFERENCES "cms_categories"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "cms_posts"
    ADD CONSTRAINT "cms_posts_author_id_users_id_fk"
    FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "cms_posts"
    ADD CONSTRAINT "cms_posts_category_id_cms_categories_id_fk"
    FOREIGN KEY ("category_id") REFERENCES "cms_categories"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "cms_posts"
    ADD CONSTRAINT "cms_posts_featured_image_upload_id_uploads_id_fk"
    FOREIGN KEY ("featured_image_upload_id") REFERENCES "uploads"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "cms_posts"
    ADD CONSTRAINT "cms_posts_og_image_upload_id_uploads_id_fk"
    FOREIGN KEY ("og_image_upload_id") REFERENCES "uploads"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "cms_post_tags"
    ADD CONSTRAINT "cms_post_tags_post_id_cms_posts_id_fk"
    FOREIGN KEY ("post_id") REFERENCES "cms_posts"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "cms_post_tags"
    ADD CONSTRAINT "cms_post_tags_tag_id_cms_tags_id_fk"
    FOREIGN KEY ("tag_id") REFERENCES "cms_tags"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "cms_post_revisions"
    ADD CONSTRAINT "cms_post_revisions_post_id_cms_posts_id_fk"
    FOREIGN KEY ("post_id") REFERENCES "cms_posts"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "cms_post_revisions"
    ADD CONSTRAINT "cms_post_revisions_editor_id_users_id_fk"
    FOREIGN KEY ("editor_id") REFERENCES "users"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "cms_comments"
    ADD CONSTRAINT "cms_comments_post_id_cms_posts_id_fk"
    FOREIGN KEY ("post_id") REFERENCES "cms_posts"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "cms_comments"
    ADD CONSTRAINT "cms_comments_user_id_users_id_fk"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "cms_comments"
    ADD CONSTRAINT "cms_comments_moderated_by_users_id_fk"
    FOREIGN KEY ("moderated_by") REFERENCES "users"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "cms_media_items"
    ADD CONSTRAINT "cms_media_items_upload_id_uploads_id_fk"
    FOREIGN KEY ("upload_id") REFERENCES "uploads"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "cms_media_items"
    ADD CONSTRAINT "cms_media_items_user_id_users_id_fk"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "cms_post_views"
    ADD CONSTRAINT "cms_post_views_post_id_cms_posts_id_fk"
    FOREIGN KEY ("post_id") REFERENCES "cms_posts"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_cms_categories_parent" ON "cms_categories" ("parent_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_cms_categories_slug" ON "cms_categories" ("slug");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_cms_tags_slug" ON "cms_tags" ("slug");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_cms_posts_author_created" ON "cms_posts" ("author_id","created_at","id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_cms_posts_category_created" ON "cms_posts" ("category_id","created_at","id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_cms_posts_status_published" ON "cms_posts" ("status","published_at","id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_cms_posts_type_status_published" ON "cms_posts" ("type","status","published_at","id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_cms_posts_slug" ON "cms_posts" ("slug");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_cms_post_tags_tag" ON "cms_post_tags" ("tag_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_cms_revisions_post_created" ON "cms_post_revisions" ("post_id","created_at","id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_cms_comments_post_status_created" ON "cms_comments" ("post_id","status","created_at","id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_cms_comments_user_created" ON "cms_comments" ("user_id","created_at","id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_cms_media_user_created" ON "cms_media_items" ("user_id","created_at","id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_cms_media_upload" ON "cms_media_items" ("upload_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_cms_post_views_post_viewed" ON "cms_post_views" ("post_id","viewed_at","id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_cms_post_views_viewed" ON "cms_post_views" ("viewed_at","id");
