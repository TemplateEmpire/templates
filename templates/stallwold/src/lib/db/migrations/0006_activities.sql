CREATE TABLE IF NOT EXISTS "activities" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text,
  "entity_type" varchar(64) NOT NULL,
  "entity_id" text NOT NULL,
  "type" varchar(64) NOT NULL,
  "title" text,
  "payload" jsonb,
  "created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "activities"
    ADD CONSTRAINT "activities_user_id_users_id_fk"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_activities_entity_created" ON "activities" ("entity_type","entity_id","created_at","id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_activities_user_created" ON "activities" ("user_id","created_at","id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_activities_type" ON "activities" ("type");
