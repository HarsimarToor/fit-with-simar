import { boolean, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

/**
 * Client results shown on the home page: before/after photos and a short quote.
 * The photos live in Supabase Storage; these columns hold their file paths.
 */
export const testimonials = pgTable("testimonials", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** First name only, for the client's privacy. */
  firstName: text("first_name").notNull(),
  /** How long they worked with you, e.g. 4 → "4 months". */
  months: integer("months").notNull(),
  quote: text("quote").notNull(),
  /** Paths inside the "results" storage bucket, e.g. "abc123.webp". */
  beforePath: text("before_path").notNull(),
  afterPath: text("after_path").notNull(),
  visible: boolean("visible").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  /** When you ticked "this client agreed in writing". Required to save. */
  consentAt: timestamp("consent_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
