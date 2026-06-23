import { pgTable, uuid, text, timestamp } from "drizzle-orm/pg-core";
import { users } from "./auth";

export const userMeta = pgTable("user_meta", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .unique() 
    .references(() => users.id, { onDelete: "cascade" }),
  lastOnline: timestamp("last_online"),
  lastLoginIp: text("last_login_ip"),
});