import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import { admins } from "./admins";

export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(),
  adminId: text("admin_id")
    .notNull()
    .references(() => admins.id, { onDelete: "cascade" }),
  expiresAt: text("expires_at").notNull(),
});

export type Session = typeof sessions.$inferSelect;
