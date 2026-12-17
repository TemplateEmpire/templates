CREATE TABLE "crm_companies" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "name" varchar(180) NOT NULL,
  "domain" varchar(180),
  "industry" varchar(120),
  "notes" text,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_crm_companies_user_name" ON "crm_companies" ("user_id", "name");
--> statement-breakpoint
CREATE TABLE "crm_contacts" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "company_id" text REFERENCES "crm_companies"("id") ON DELETE set null,
  "first_name" varchar(80) NOT NULL,
  "last_name" varchar(80) NOT NULL,
  "email" varchar(255) NOT NULL,
  "phone" varchar(60),
  "role" varchar(120),
  "tags" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "notes" text,
  "last_contacted_at" timestamp with time zone,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_crm_contacts_user_name" ON "crm_contacts" ("user_id", "last_name", "first_name");
--> statement-breakpoint
CREATE INDEX "idx_crm_contacts_user_email" ON "crm_contacts" ("user_id", "email");
--> statement-breakpoint
CREATE INDEX "idx_crm_contacts_company" ON "crm_contacts" ("company_id");
--> statement-breakpoint
CREATE TABLE "crm_pipelines" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "name" varchar(120) NOT NULL,
  "is_default" boolean NOT NULL DEFAULT false,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_crm_pipelines_user_default" ON "crm_pipelines" ("user_id", "is_default");
--> statement-breakpoint
CREATE TABLE "crm_pipeline_stages" (
  "id" text PRIMARY KEY NOT NULL,
  "pipeline_id" text NOT NULL REFERENCES "crm_pipelines"("id") ON DELETE cascade,
  "name" varchar(120) NOT NULL,
  "position" integer NOT NULL,
  "probability" integer NOT NULL DEFAULT 0,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_crm_stages_pipeline_position" ON "crm_pipeline_stages" ("pipeline_id", "position");
--> statement-breakpoint
CREATE TABLE "crm_deals" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "company_id" text REFERENCES "crm_companies"("id") ON DELETE set null,
  "contact_id" text REFERENCES "crm_contacts"("id") ON DELETE set null,
  "pipeline_id" text NOT NULL REFERENCES "crm_pipelines"("id") ON DELETE cascade,
  "stage_id" text NOT NULL REFERENCES "crm_pipeline_stages"("id") ON DELETE restrict,
  "title" varchar(180) NOT NULL,
  "value_cents" integer NOT NULL DEFAULT 0,
  "currency" varchar(3) NOT NULL DEFAULT 'usd',
  "expected_close_date" timestamp with time zone,
  "status" varchar(20) NOT NULL DEFAULT 'open',
  "lost_reason" text,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_crm_deals_user_status" ON "crm_deals" ("user_id", "status");
--> statement-breakpoint
CREATE INDEX "idx_crm_deals_pipeline_stage" ON "crm_deals" ("pipeline_id", "stage_id");
--> statement-breakpoint
CREATE INDEX "idx_crm_deals_expected_close" ON "crm_deals" ("expected_close_date");
--> statement-breakpoint
CREATE TABLE "crm_activities" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "contact_id" text REFERENCES "crm_contacts"("id") ON DELETE set null,
  "company_id" text REFERENCES "crm_companies"("id") ON DELETE set null,
  "deal_id" text REFERENCES "crm_deals"("id") ON DELETE set null,
  "type" varchar(40) NOT NULL,
  "title" varchar(180) NOT NULL,
  "notes" text,
  "activity_at" timestamp with time zone NOT NULL,
  "duration_minutes" integer,
  "created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_crm_activities_user_activity" ON "crm_activities" ("user_id", "activity_at");
--> statement-breakpoint
CREATE INDEX "idx_crm_activities_deal" ON "crm_activities" ("deal_id");
--> statement-breakpoint
CREATE INDEX "idx_crm_activities_contact" ON "crm_activities" ("contact_id");
--> statement-breakpoint
CREATE TABLE "crm_tasks" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "contact_id" text REFERENCES "crm_contacts"("id") ON DELETE set null,
  "deal_id" text REFERENCES "crm_deals"("id") ON DELETE set null,
  "title" varchar(180) NOT NULL,
  "due_at" timestamp with time zone NOT NULL,
  "status" varchar(20) NOT NULL DEFAULT 'open',
  "priority" varchar(20) NOT NULL DEFAULT 'normal',
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_crm_tasks_user_due" ON "crm_tasks" ("user_id", "status", "due_at");
--> statement-breakpoint
CREATE TABLE "crm_email_templates" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "title" varchar(120) NOT NULL,
  "subject" varchar(180) NOT NULL,
  "body" text NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_crm_email_templates_user_title" ON "crm_email_templates" ("user_id", "title");
--> statement-breakpoint
CREATE TABLE "crm_email_events" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "contact_id" text REFERENCES "crm_contacts"("id") ON DELETE set null,
  "deal_id" text REFERENCES "crm_deals"("id") ON DELETE set null,
  "template_id" text REFERENCES "crm_email_templates"("id") ON DELETE set null,
  "subject" varchar(180) NOT NULL,
  "status" varchar(30) NOT NULL DEFAULT 'sent',
  "sent_at" timestamp with time zone NOT NULL,
  "opened_at" timestamp with time zone
);
--> statement-breakpoint
CREATE INDEX "idx_crm_email_events_user_sent" ON "crm_email_events" ("user_id", "sent_at");
