ALTER TYPE "public"."skill_category" ADD VALUE 'Infrastructure' BEFORE 'Tools';--> statement-breakpoint
ALTER TABLE "skills" ADD COLUMN "sort_order" integer;