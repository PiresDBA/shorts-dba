ALTER TABLE state ADD COLUMN rotation INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE commands ADD COLUMN rotation INTEGER;
