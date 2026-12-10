DROP TABLE entries;
--> statement-breakpoint
DROP TABLE entry_details;
--> statement-breakpoint
CREATE TABLE state (
  id INTEGER PRIMARY KEY,
  script TEXT NOT NULL,
  speed INTEGER NOT NULL,
  font_size INTEGER NOT NULL,
  mirror INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE commands (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,
  speed INTEGER,
  font_size INTEGER,
  mirror INTEGER,
  created_at INTEGER NOT NULL
);
