import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { bookings, clients, payments, webhookEvents } from "@/db/schema";
import type { PaymongoEvent } from "@/lib/paymongo";
import { confirmBooking } from "./booking.service";
import { onBookingConfirmed, onPaymentConflict } from "./notification.service";

/**
 * Handles one verified PayMongo webhook event. Safe to call twice with the
 * same event: the webhook_events table makes sure it's only processed once.
 */
export async function handlePaymongoEvent(event: PaymongoEvent) {
  const db = getDb();
  const eventId = event.data.id;
  const type = event.data.attributes.type;

  await db
    .insert(webhookEvents)
    .values({ provider: "paymongo", eventId, type })
    .onConflictDoNothing({ target: webhookEvents.eventId });

  const [record] = await db.select().from(webhookEvents).where(eq(webhookEvents.eventId, eventId));
  if (record?.processedAt) return { skipped: "already processed" };

  if (type === "checkout_session.payment.paid") {
    const session = event.data.attributes.data;
    const bookingId = session.attributes.metadata?.booking_id;
    if (!bookingId) throw new Error(`Checkout ${session.id} has no booking_id`);

    const payment = session.attributes.payments?.[0];
    await db
      .insert(payments)
      .values({
        bookingId,
        provider: "paymongo",
        providerRef: payment?.id ?? session.id,
        amountCentavos: payment?.attributes.amount ?? 0,
        feeCentavos: payment?.attributes.fee ?? null,
        method: payment?.attributes.source?.type ?? session.attributes.payment_method_used ?? null,
        status: "paid",
        paidAt: payment?.attributes.paid_at ? new Date(payment.attributes.paid_at * 1000) : new Date(),
      })
      .onConflictDoNothing({ target: payments.providerRef });

    const result = await confirmBooking(bookingId);
    if (result.outcome === "confirmed") await onBookingConfirmed(bookingId, "payment");
    if (result.outcome === "conflict") await onPaymentConflict(bookingId);
  }

  await db
    .update(webhookEvents)
    .set({ processedAt: new Date() })
    .where(eq(webhookEvents.eventId, eventId));

  return { handled: type };
}

/** Every payment received, newest first (admin Payments page). */
export async function listPayments() {
  return getDb()
    .select({
      id: payments.id,
      paidAt: payments.paidAt,
      amountCentavos: payments.amountCentavos,
      feeCentavos: payments.feeCentavos,
      method: payments.method,
      providerRef: payments.providerRef,
      bookingId: payments.bookingId,
      clientName: clients.name,
    })
    .from(payments)
    .innerJoin(bookings, eq(payments.bookingId, bookings.id))
    .innerJoin(clients, eq(bookings.clientId, clients.id))
    .orderBy(desc(payments.paidAt))
    .limit(200);
}
