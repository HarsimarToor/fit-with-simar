import { and, asc, desc, eq, gt, inArray, lt, lte } from "drizzle-orm";
import { getDb } from "@/db";
import { bookings, clients, payments, services } from "@/db/schema";
import { deleteCallEvent, isGoogleConfigured, moveCallEvent } from "@/lib/google-calendar";
import type { CreateBookingInput } from "@/server/validation/booking";
import { getSettings, isSlotOpen } from "./availability.service";

/** The slot is no longer open (taken, too soon, or outside your hours). */
export class SlotUnavailableError extends Error {
  constructor() {
    super("That time is no longer available. Please pick another.");
  }
}

/** Postgres error 23505 = a unique rule was broken (our double-booking guard). */
function isUniqueViolation(error: unknown): boolean {
  const e = error as { code?: string; cause?: { code?: string } };
  return e?.code === "23505" || e?.cause?.code === "23505";
}

/** Marks holds whose time has run out as expired, freeing their slots. */
export async function expireStaleHolds(now = new Date()) {
  const db = getDb();
  const expired = await db
    .update(bookings)
    .set({ status: "expired" })
    .where(and(eq(bookings.status, "pending_payment"), lt(bookings.holdExpiresAt, now)))
    .returning({ id: bookings.id });
  return expired.length;
}

/**
 * Holds a slot for the client while they pay.
 *
 * 1. Check the time is really open (never trust the browser).
 * 2. Expire old holds, so a dead hold can't block this slot.
 * 3. Create or update the client by email.
 * 4. Insert the booking. If someone grabbed the same slot a split second
 *    earlier, the database's unique rule rejects it → SlotUnavailableError.
 */
export async function createHold(input: CreateBookingInput) {
  const db = getDb();
  const now = new Date();

  if (!(await isSlotOpen(input.startsAt, now))) throw new SlotUnavailableError();

  const config = await getSettings();
  const [call] = await db
    .select()
    .from(services)
    .where(and(eq(services.kind, "call"), eq(services.bookable, true)))
    .limit(1);
  if (!call || call.pricePhp == null) {
    throw new Error("No bookable call service. Run `pnpm db:seed` first.");
  }

  const startsAt = new Date(input.startsAt);
  const endsAt = new Date(startsAt.getTime() + config.slotMinutes * 60 * 1000);
  const holdExpiresAt = new Date(now.getTime() + config.holdMinutes * 60 * 1000);

  await expireStaleHolds(now);

  try {
    return await db.transaction(async (tx) => {
      const [client] = await tx
        .insert(clients)
        .values({ name: input.name, email: input.email, phone: input.phone })
        .onConflictDoUpdate({
          target: clients.email,
          set: { name: input.name, phone: input.phone },
        })
        .returning({ id: clients.id });

      const [booking] = await tx
        .insert(bookings)
        .values({
          clientId: client.id,
          serviceId: call.id,
          startsAt,
          endsAt,
          holdExpiresAt,
          topic: input.topic || null,
          pricePhp: call.pricePhp!,
        })
        .returning({ id: bookings.id });

      // The checkout charges what the booking was saved with: one source of truth.
      return { id: booking.id, pricePhp: call.pricePhp!, serviceName: call.name };
    });
  } catch (error) {
    if (isUniqueViolation(error)) throw new SlotUnavailableError();
    throw error;
  }
}

/** What the booking status page may show. No email or phone: the URL could be shared. */
export async function getBookingForClient(id: string) {
  const db = getDb();
  const [row] = await db
    .select({
      id: bookings.id,
      status: bookings.status,
      startsAt: bookings.startsAt,
      endsAt: bookings.endsAt,
      holdExpiresAt: bookings.holdExpiresAt,
      pricePhp: bookings.pricePhp,
      meetUrl: bookings.meetUrl,
      checkoutUrl: bookings.checkoutUrl,
      serviceName: services.name,
      clientName: clients.name,
    })
    .from(bookings)
    .innerJoin(services, eq(bookings.serviceId, services.id))
    .innerJoin(clients, eq(bookings.clientId, clients.id))
    .where(eq(bookings.id, id));

  if (!row) return null;

  // A hold that ran out counts as expired even before the cleanup job runs.
  const status =
    row.status === "pending_payment" && row.holdExpiresAt && row.holdExpiresAt < new Date()
      ? "expired"
      : row.status;

  return {
    ...row,
    status,
    firstName: row.clientName.split(" ")[0],
    meetUrl: status === "confirmed" ? row.meetUrl : null,
    checkoutUrl: status === "pending_payment" ? row.checkoutUrl : null,
  };
}

export type ClientBooking = NonNullable<Awaited<ReturnType<typeof getBookingForClient>>>;

/** Saves the payment provider's checkout so the client can come back to it. */
export async function attachCheckout(bookingId: string, checkout: { id: string; checkoutUrl: string }) {
  await getDb()
    .update(bookings)
    .set({ checkoutId: checkout.id, checkoutUrl: checkout.checkoutUrl })
    .where(eq(bookings.id, bookingId));
}

/** Frees a held slot straight away (e.g. the payment page couldn't be created). */
export async function releaseHold(bookingId: string) {
  await getDb()
    .update(bookings)
    .set({ status: "cancelled" })
    .where(and(eq(bookings.id, bookingId), eq(bookings.status, "pending_payment")));
}

export type ConfirmResult =
  | { outcome: "confirmed" }
  | { outcome: "already_confirmed" }
  | { outcome: "conflict" } // paid, but the slot is gone
  | { outcome: "not_found" };

/**
 * Marks a booking as paid/confirmed.
 *
 * Normally the booking is still "pending_payment". It can also be "expired" if
 * the client paid just after the 15 minutes ran out: then we confirm it only
 * if nobody else has taken the slot (the unique index decides). Otherwise it's
 * a conflict and you're alerted to rebook or refund.
 *
 * The Meet link and emails happen afterwards, in notification.service.
 */
export async function confirmBooking(bookingId: string): Promise<ConfirmResult> {
  const db = getDb();
  const [booking] = await db
    .select({ status: bookings.status })
    .from(bookings)
    .where(eq(bookings.id, bookingId));

  if (!booking) return { outcome: "not_found" };
  if (booking.status === "confirmed" || booking.status === "completed") {
    return { outcome: "already_confirmed" };
  }
  if (booking.status !== "pending_payment" && booking.status !== "expired") {
    return { outcome: "conflict" };
  }

  try {
    const updated = await db
      .update(bookings)
      .set({ status: "confirmed", confirmedAt: new Date(), holdExpiresAt: null })
      .where(
        and(eq(bookings.id, bookingId), eq(bookings.status, booking.status)),
      )
      .returning({ id: bookings.id });
    // Someone else changed it in between (e.g. a duplicate webhook): treat as done.
    return updated.length ? { outcome: "confirmed" } : { outcome: "already_confirmed" };
  } catch (error) {
    if (isUniqueViolation(error)) return { outcome: "conflict" };
    throw error;
  }
}

/**
 * Cancels a held or confirmed booking and frees its slot.
 * If it had a calendar event, Google deletes it and emails the client.
 * Refunds (if paid) are done in your payment dashboard.
 */
export async function cancelBooking(bookingId: string) {
  const db = getDb();
  const [booking] = await db
    .update(bookings)
    .set({ status: "cancelled" })
    .where(and(eq(bookings.id, bookingId), inArray(bookings.status, ["pending_payment", "confirmed", "expired"])))
    .returning({ googleEventId: bookings.googleEventId });

  if (booking?.googleEventId && isGoogleConfigured()) {
    try {
      await deleteCallEvent(booking.googleEventId);
    } catch (error) {
      console.error("[cancel] Could not delete the calendar event", error);
    }
  }
  return Boolean(booking);
}

/** After a call: mark it as happened, or as a no-show. */
export async function markCallOutcome(bookingId: string, outcome: "completed" | "no_show") {
  await getDb()
    .update(bookings)
    .set({ status: outcome })
    .where(and(eq(bookings.id, bookingId), eq(bookings.status, "confirmed")));
}

/**
 * Moves a confirmed booking to another open slot. The database's unique rule
 * still guards against a clash; the calendar event moves with it.
 */
export async function rescheduleBooking(bookingId: string, newStartsAt: string) {
  if (!(await isSlotOpen(newStartsAt))) throw new SlotUnavailableError();

  const db = getDb();
  const config = await getSettings();
  const startsAt = new Date(newStartsAt);
  const endsAt = new Date(startsAt.getTime() + config.slotMinutes * 60 * 1000);

  let updated: { googleEventId: string | null }[];
  try {
    updated = await db
      .update(bookings)
      .set({ startsAt, endsAt })
      .where(and(eq(bookings.id, bookingId), eq(bookings.status, "confirmed")))
      .returning({ googleEventId: bookings.googleEventId });
  } catch (error) {
    if (isUniqueViolation(error)) throw new SlotUnavailableError();
    throw error;
  }

  const eventId = updated[0]?.googleEventId;
  if (eventId && isGoogleConfigured()) {
    try {
      await moveCallEvent(eventId, startsAt, endsAt);
    } catch (error) {
      console.error("[reschedule] Could not move the calendar event", error);
    }
  }
  return updated.length > 0;
}

export type BookingView = "upcoming" | "awaiting" | "past" | "cancelled";

/** The admin bookings list, by tab. */
export async function listBookings(view: BookingView, now = new Date()) {
  const db = getDb();
  const where = {
    upcoming: and(eq(bookings.status, "confirmed"), gt(bookings.endsAt, now)),
    awaiting: and(inArray(bookings.status, ["pending_payment", "expired"]), gt(bookings.startsAt, now)),
    past: and(
      inArray(bookings.status, ["confirmed", "completed", "no_show"]),
      lte(bookings.endsAt, now),
    ),
    cancelled: eq(bookings.status, "cancelled"),
  }[view];

  return db
    .select({
      id: bookings.id,
      startsAt: bookings.startsAt,
      status: bookings.status,
      holdExpiresAt: bookings.holdExpiresAt,
      clientName: clients.name,
      clientId: clients.id,
    })
    .from(bookings)
    .innerJoin(clients, eq(bookings.clientId, clients.id))
    .where(where)
    .orderBy(view === "upcoming" || view === "awaiting" ? asc(bookings.startsAt) : desc(bookings.startsAt))
    .limit(200);
}

/** One booking with its client and payments, for the admin detail page. */
export async function getBookingDetail(id: string) {
  const db = getDb();
  const [row] = await db
    .select({ booking: bookings, client: clients, service: services })
    .from(bookings)
    .innerJoin(clients, eq(bookings.clientId, clients.id))
    .innerJoin(services, eq(bookings.serviceId, services.id))
    .where(eq(bookings.id, id));
  if (!row) return null;

  const bookingPayments = await db
    .select()
    .from(payments)
    .where(eq(payments.bookingId, id))
    .orderBy(desc(payments.paidAt));

  return { ...row, payments: bookingPayments };
}
