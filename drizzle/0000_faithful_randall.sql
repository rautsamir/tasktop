CREATE TABLE `tasks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`source` text,
	`source_type` text DEFAULT 'manual',
	`owner` text,
	`due_date` text,
	`status` text DEFAULT 'todo',
	`assigned_agent` text,
	`created_at` text DEFAULT '' NOT NULL,
	`updated_at` text DEFAULT '' NOT NULL
);
