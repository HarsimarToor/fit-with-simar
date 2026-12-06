import { pgTable, serial, smallint, time } from "drizzle-orm/pg-core";

/**
 * Your weekly hours, in Philippine time.
 * One row per block, e.g. Monday 14:00–20:00. Two blocks on one day are fine.
 */
export const availabilityRules = pgTable("availability_rules", {
  id: serial("id").primaryKey(),
  /** 0 = Sunday, 1 = Monday … 6 = Saturday */
  weekday: smallint("weekday").notNull(),
  /** "14:00:00" */
  startTime: time("start_time").notNull(),
  endTime: time("end_time").notNull(),
});
