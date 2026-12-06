import { sql } from "drizzle-orm";
import {
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { clients } from "./clients";
import { services } from "./services";

export const bookingStatus = pgEnum("booking_status", [
  "pending_payment", // slot held, waiting for payment
  "confirmed", // paid
  "completed", // the call happened
  "expired", // hold ran out before payment
  "cancelled",
  "no_show",
]);

/** One row per call. */
export const bookings = pgTable(
  "bookings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id),
    serviceId: uuid("service_id")
      .notNull()
      .references(() => services.id),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    status: bookingStatus("status").notNull().default("pending_payment"),
    holdExpiresAt: timestamp("hold_expires_at", { withTimezone: true }),
    /** "What do you want help with?" from the form */
    topic: text("topic"),
    /** Price at the moment of booking, so later price changes don't rewrite history. */
    pricePhp: integer("price_php").notNull(),
    meetUrl: text("meet_url"),
    googleEventId: text("google_event_id"),
    /** The payment provider's checkout session, so the client can return to pay. */
    checkoutId: text("checkout_id"),
    checkoutUrl: text("checkout_url"),
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    // THE double-booking guard: the database itself refuses a second active
    // booking at the same start time, even if two people tap in the same second.
    uniqueIndex("bookings_active_start_unique")
      .on(table.startsAt)
      .where(sql`${table.status} in ('pending_payment', 'confirmed')`),
    index("bookings_starts_at_idx").on(table.startsAt),
    index("bookings_client_idx").on(table.clientId),
  ],
);
