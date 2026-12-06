import { integer, pgTable } from "drizzle-orm/pg-core";

/**
 * Booking rules you can change without touching code.
 * There is only ever one row (id = 1).
 */
export const settings = pgTable("settings", {
  id: integer("id").primaryKey().default(1),
  slotMinutes: integer("slot_minutes").notNull().default(60),
  /** Gap kept free after each call. 0 = back to back. */
  bufferMinutes: integer("buffer_minutes").notNull().default(0),
  /** How far ahead someone must book (12 = not within the next 12 hours). */
  minNoticeHours: integer("min_notice_hours").notNull().default(12),
  /** How far into the future the calendar goes. */
  maxDaysAhead: integer("max_days_ahead").notNull().default(21),
  /** How long a slot is held while the client pays. */
  holdMinutes: integer("hold_minutes").notNull().default(15),
});
