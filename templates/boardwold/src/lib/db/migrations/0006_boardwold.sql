CREATE TABLE "project_boards" (
  "id" text PRIMARY KEY NOT NULL,
  "owner_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "name" varchar(140) NOT NULL,
  "slug" varchar(140) NOT NULL UNIQUE,
  "description" text,
  "template" varchar(40) DEFAULT 'custom' NOT NULL,
  "visibility" varchar(20) DEFAULT 'team' NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_project_boards_owner" ON "project_boards" ("owner_id");
--> statement-breakpoint
CREATE INDEX "idx_project_boards_template" ON "project_boards" ("template");
--> statement-breakpoint
CREATE TABLE "project_board_members" (
  "board_id" text NOT NULL REFERENCES "project_boards"("id") ON DELETE cascade,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "role" varchar(20) DEFAULT 'member' NOT NULL,
  "created_at" timestamp with time zone NOT NULL,
  PRIMARY KEY ("board_id", "user_id")
);
--> statement-breakpoint
CREATE INDEX "idx_project_board_members_user" ON "project_board_members" ("user_id");
--> statement-breakpoint
CREATE TABLE "project_board_columns" (
  "id" text PRIMARY KEY NOT NULL,
  "board_id" text NOT NULL REFERENCES "project_boards"("id") ON DELETE cascade,
  "name" varchar(80) NOT NULL,
  "slug" varchar(80) NOT NULL,
  "position" integer NOT NULL,
  "wip_limit" integer DEFAULT 6 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "uniq_project_column_slug" ON "project_board_columns" ("board_id", "slug");
--> statement-breakpoint
CREATE INDEX "idx_project_columns_board_position" ON "project_board_columns" ("board_id", "position");
--> statement-breakpoint
CREATE TABLE "project_task_labels" (
  "id" text PRIMARY KEY NOT NULL,
  "board_id" text NOT NULL REFERENCES "project_boards"("id") ON DELETE cascade,
  "name" varchar(60) NOT NULL,
  "color_token" varchar(40) DEFAULT 'accent' NOT NULL,
  "created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "uniq_project_label_name" ON "project_task_labels" ("board_id", "name");
--> statement-breakpoint
CREATE INDEX "idx_project_labels_board" ON "project_task_labels" ("board_id");
--> statement-breakpoint
CREATE TABLE "project_tasks" (
  "id" text PRIMARY KEY NOT NULL,
  "board_id" text NOT NULL REFERENCES "project_boards"("id") ON DELETE cascade,
  "column_id" text NOT NULL REFERENCES "project_board_columns"("id"),
  "parent_task_id" text,
  "assignee_id" text REFERENCES "users"("id") ON DELETE set null,
  "created_by_id" text REFERENCES "users"("id") ON DELETE set null,
  "title" varchar(180) NOT NULL,
  "description" text,
  "priority" varchar(20) DEFAULT 'medium' NOT NULL,
  "due_date" timestamp with time zone,
  "position" integer DEFAULT 0 NOT NULL,
  "archived_at" timestamp with time zone,
  "created_at" timestamp with time zone NOT NULL,
  "updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_project_tasks_board_column" ON "project_tasks" ("board_id", "column_id", "position");
--> statement-breakpoint
CREATE INDEX "idx_project_tasks_assignee_due" ON "project_tasks" ("assignee_id", "due_date");
--> statement-breakpoint
CREATE INDEX "idx_project_tasks_parent" ON "project_tasks" ("parent_task_id");
--> statement-breakpoint
CREATE INDEX "idx_project_tasks_archived" ON "project_tasks" ("archived_at");
--> statement-breakpoint
CREATE TABLE "project_task_label_assignments" (
  "task_id" text NOT NULL REFERENCES "project_tasks"("id") ON DELETE cascade,
  "label_id" text NOT NULL REFERENCES "project_task_labels"("id") ON DELETE cascade,
  PRIMARY KEY ("task_id", "label_id")
);
--> statement-breakpoint
CREATE INDEX "idx_project_task_labels_label" ON "project_task_label_assignments" ("label_id");
--> statement-breakpoint
CREATE TABLE "project_task_checklists" (
  "id" text PRIMARY KEY NOT NULL,
  "task_id" text NOT NULL REFERENCES "project_tasks"("id") ON DELETE cascade,
  "label" varchar(180) NOT NULL,
  "done" boolean DEFAULT false NOT NULL,
  "position" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_project_checklists_task" ON "project_task_checklists" ("task_id", "position");
--> statement-breakpoint
CREATE TABLE "project_task_comments" (
  "id" text PRIMARY KEY NOT NULL,
  "task_id" text NOT NULL REFERENCES "project_tasks"("id") ON DELETE cascade,
  "user_id" text REFERENCES "users"("id") ON DELETE set null,
  "body" text NOT NULL,
  "mentions" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_project_comments_task_created" ON "project_task_comments" ("task_id", "created_at");
--> statement-breakpoint
CREATE TABLE "project_task_attachments" (
  "id" text PRIMARY KEY NOT NULL,
  "task_id" text NOT NULL REFERENCES "project_tasks"("id") ON DELETE cascade,
  "filename" varchar(180) NOT NULL,
  "url" text NOT NULL,
  "size" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_project_attachments_task" ON "project_task_attachments" ("task_id");
