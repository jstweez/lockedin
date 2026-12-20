ALTER TABLE "habits" ADD COLUMN "active" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "habits" ADD COLUMN "target_days" integer DEFAULT 5 NOT NULL;--> statement-breakpoint
ALTER TABLE "habits" ADD COLUMN "target_amount" double precision;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "weight_unit" text DEFAULT 'lb' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "distance_unit" text DEFAULT 'mi' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "week_start" text DEFAULT 'mon' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "time_format" text DEFAULT '12h' NOT NULL;