CREATE TABLE IF NOT EXISTS "uploads" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL,
  "filename" text NOT NULL,
  "mime_type" varchar(127) NOT NULL,
  "size" integer NOT NULL,
  "storage_key" text NOT NULL,
  "storage_provider" varchar(20) NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  CONSTRAINT "uploads_storage_key_unique" UNIQUE ("storage_key")
);
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "uploads"
    ADD CONSTRAINT "uploads_user_id_users_id_fk"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_uploads_user_created" ON "uploads" ("user_id","created_at");
