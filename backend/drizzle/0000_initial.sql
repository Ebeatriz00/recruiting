CREATE TYPE "public"."requisition_status" AS ENUM('pending_approval', 'open', 'rejected', 'filled');--> statement-breakpoint
CREATE TYPE "public"."role" AS ENUM('admin', 'approver', 'recruiter');--> statement-breakpoint
CREATE TYPE "public"."source" AS ENUM('referral', 'job_board', 'linkedin', 'website');--> statement-breakpoint
CREATE TYPE "public"."stage" AS ENUM('applied', 'screening', 'interview', 'offer', 'hired', 'rejected');--> statement-breakpoint
CREATE TABLE "candidates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"requisition_id" uuid NOT NULL,
	"full_name" text NOT NULL,
	"email" text NOT NULL,
	"source" "source" NOT NULL,
	"expected_salary" integer NOT NULL,
	"stage" "stage" NOT NULL,
	"rejection_reason" text,
	"applied_at" timestamp with time zone NOT NULL,
	"stage_changed_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cost_centers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"approver_id" uuid NOT NULL,
	CONSTRAINT "cost_centers_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "requisitions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"number" serial NOT NULL,
	"title" text NOT NULL,
	"cost_center_id" uuid NOT NULL,
	"headcount" integer NOT NULL,
	"salary_max" integer NOT NULL,
	"justification" text NOT NULL,
	"status" "requisition_status" NOT NULL,
	"requested_by" uuid NOT NULL,
	"decided_by" uuid,
	"decision_note" text,
	"created_at" timestamp with time zone NOT NULL,
	"decided_at" timestamp with time zone,
	CONSTRAINT "requisitions_number_unique" UNIQUE("number")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"full_name" text NOT NULL,
	"role" "role" NOT NULL,
	"password_hash" text NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "candidates" ADD CONSTRAINT "candidates_requisition_id_requisitions_id_fk" FOREIGN KEY ("requisition_id") REFERENCES "public"."requisitions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cost_centers" ADD CONSTRAINT "cost_centers_approver_id_users_id_fk" FOREIGN KEY ("approver_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requisitions" ADD CONSTRAINT "requisitions_cost_center_id_cost_centers_id_fk" FOREIGN KEY ("cost_center_id") REFERENCES "public"."cost_centers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requisitions" ADD CONSTRAINT "requisitions_requested_by_users_id_fk" FOREIGN KEY ("requested_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requisitions" ADD CONSTRAINT "requisitions_decided_by_users_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "candidates_requisition_id_email_index" ON "candidates" USING btree ("requisition_id","email");--> statement-breakpoint
CREATE INDEX "candidates_requisition_id_stage_index" ON "candidates" USING btree ("requisition_id","stage");--> statement-breakpoint
CREATE INDEX "requisitions_status_cost_center_id_index" ON "requisitions" USING btree ("status","cost_center_id");