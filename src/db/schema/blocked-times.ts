import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

/** Time off: a whole day, an afternoon or a single slot nobody can book. */
export const blockedTimes = pgTable("blocked_times", {
  id: uuid("id").primaryKey().defaultRandom(),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  reason: text("reason"),
});
