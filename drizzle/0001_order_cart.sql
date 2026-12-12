ALTER TABLE "orders" ADD COLUMN "source_cart_id" uuid;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "paid_at" timestamp with time zone;