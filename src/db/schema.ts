import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const taskCategoryEnum = [
  "question",
  "use_case_discovery",
  "troubleshooting",
  "demo",
  "poc",
  "follow_up",
  "other",
] as const;

export const accounts = sqliteTable("accounts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  aeName: text("ae_name"), // Account Executive you work with
  createdAt: text("created_at").notNull().default(""),
  updatedAt: text("updated_at").notNull().default(""),
});

export const tasks = sqliteTable("tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  description: text("description"),
  source: text("source"),
  sourceType: text("source_type", {
    enum: ["manual", "meeting_notes", "slack", "google_docs"],
  }).default("manual"),
  owner: text("owner"),
  dueDate: text("due_date"),
  status: text("status", {
    enum: ["todo", "in_progress", "sent_to_agent", "done"],
  }).default("todo"),
  assignedAgent: text("assigned_agent", {
    enum: ["cursor", "copilot", "manual", "other"],
  }),
  accountId: integer("account_id"), // FK to accounts – which customer/account
  category: text("category", {
    enum: taskCategoryEnum,
  }),
  createdAt: text("created_at").notNull().default(""),
  updatedAt: text("updated_at").notNull().default(""),
});

export type Account = typeof accounts.$inferSelect;
export type NewAccount = typeof accounts.$inferInsert;
export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;
