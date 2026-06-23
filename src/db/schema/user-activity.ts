import { pgTable, text, timestamp, uuid, pgEnum } from "drizzle-orm/pg-core";
import { users } from "./auth"; // your BetterAuth users table

export const activityTypeEnum = pgEnum("activity_type", [
  "login",
  "logout",
  "password_change",
  "profile_update",
  "email_change",
  "two_factor_enabled",
  "two_factor_disabled",
  "session_revoked",
  "account_deleted",
]);

export const userActivity = pgTable("user_activity", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: activityTypeEnum("type").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  metadata: text("metadata"), // JSON string for extra data
  createdAt: timestamp("created_at").notNull().defaultNow(),
});