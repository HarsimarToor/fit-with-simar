import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

/** Everyone who has booked. One row per email, however many calls they book. */
export const clients = pgTable("clients", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  /** Always stored in lowercase so "Juan@Gmail.com" and "juan@gmail.com" match. */
  email: text("email").notNull().unique(),
  phone: text("phone").notNull(),
  /** Your private notes (admin only, Part 4). */
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
