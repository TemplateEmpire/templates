CREATE TABLE "ai_conversations" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "title" varchar(140) NOT NULL,
  "provider" varchar(32) NOT NULL DEFAULT 'demo',
  "model" varchar(80) NOT NULL DEFAULT 'demo-promptfen',
  "system_prompt" text NOT NULL,
  "max_tokens" integer NOT NULL DEFAULT 4000,
  "pinned" boolean NOT NULL DEFAULT false,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_ai_conversations_user_pinned" ON "ai_conversations" ("user_id", "pinned", "updated_at");
--> statement-breakpoint
CREATE INDEX "idx_ai_conversations_user_title" ON "ai_conversations" ("user_id", "title");
--> statement-breakpoint
CREATE TABLE "ai_messages" (
  "id" text PRIMARY KEY NOT NULL,
  "conversation_id" text NOT NULL REFERENCES "ai_conversations"("id") ON DELETE cascade,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "role" varchar(16) NOT NULL,
  "content" text NOT NULL,
  "provider" varchar(32),
  "model" varchar(80),
  "input_tokens" integer NOT NULL DEFAULT 0,
  "output_tokens" integer NOT NULL DEFAULT 0,
  "cost_usd_micros" integer NOT NULL DEFAULT 0,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_ai_messages_conversation_created" ON "ai_messages" ("conversation_id", "created_at");
--> statement-breakpoint
CREATE INDEX "idx_ai_messages_user_created" ON "ai_messages" ("user_id", "created_at");
--> statement-breakpoint
CREATE TABLE "ai_prompt_templates" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text REFERENCES "users"("id") ON DELETE cascade,
  "title" varchar(120) NOT NULL,
  "description" text NOT NULL,
  "prompt" text NOT NULL,
  "category" varchar(60) NOT NULL,
  "built_in" boolean NOT NULL DEFAULT false,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_ai_prompts_user_category" ON "ai_prompt_templates" ("user_id", "category");
--> statement-breakpoint
CREATE INDEX "idx_ai_prompts_builtin" ON "ai_prompt_templates" ("built_in");
--> statement-breakpoint
CREATE TABLE "ai_usage_events" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "conversation_id" text REFERENCES "ai_conversations"("id") ON DELETE set null,
  "message_id" text REFERENCES "ai_messages"("id") ON DELETE set null,
  "provider" varchar(32) NOT NULL,
  "model" varchar(80) NOT NULL,
  "input_tokens" integer NOT NULL,
  "output_tokens" integer NOT NULL,
  "cost_usd_micros" integer NOT NULL,
  "created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_ai_usage_user_created" ON "ai_usage_events" ("user_id", "created_at");
--> statement-breakpoint
CREATE INDEX "idx_ai_usage_provider_model" ON "ai_usage_events" ("provider", "model");
