import { index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { bookings } from "./bookings";

/**
 * One row per payment received from the payment provider.
 * Amounts are in centavos (₱500.00 = 50000) so there are never rounding errors.
 */
export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    bookingId: uuid("booking_id")
      .notNull()
      .references(() => bookings.id),
    provider: text("provider").notNull(), // "paymongo"
    /** The provider's id for this payment. Unique, so the same payment is never saved twice. */
    providerRef: text("provider_ref").notNull().unique(),
    amountCentavos: integer("amount_centavos").notNull(),
    feeCentavos: integer("fee_centavos"),
    method: text("method"), // "gcash", "paymaya", "card", "qrph"
    status: text("status").notNull(), // "paid"
    paidAt: timestamp("paid_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("payments_booking_idx").on(table.bookingId)],
);
