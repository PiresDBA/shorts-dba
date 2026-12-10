ALTER TABLE state ADD COLUMN rec_status TEXT NOT NULL DEFAULT 'idle';
--> statement-breakpoint
ALTER TABLE state ADD COLUMN rec_seconds INTEGER;
