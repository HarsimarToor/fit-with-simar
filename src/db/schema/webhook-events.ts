import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

/**
 * Every webhook we receive, by the provider's event id.
 * Payment providers retry webhooks, so the same event can arrive twice.
 * Checking this table first means a booking is never confirmed twice.
 */
export const webhookEvents = pgTable("webhook_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  provider: text("provider").notNull(),
  eventId: text("event_id").notNull().unique(),
  type: text("type").notNull(),
  receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
  /** null until handled successfully; a retry of an unprocessed event is handled again. */
  processedAt: timestamp("processed_at", { withTimezone: true }),
});
