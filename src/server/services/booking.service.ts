import { and, eq, lt } from "drizzle-orm";
import { getDb } from "@/db";
import { bookings, clients, services } from "@/db/schema";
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

      return booking;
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
