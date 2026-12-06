import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  gte,
  inArray,
  lt,
  sql,
} from "drizzle-orm";
import { getDb } from "@/db";
import { bookings, clients } from "@/db/schema";
import { manilaMonthRange, manilaWeekRange } from "@/lib/dates";

const PAID = ["confirmed", "completed", "no_show"] as const;

/** Everything the admin overview shows, in one call. */
export async function getOverview(now = new Date()) {
  const db = getDb();
  const week = manilaWeekRange(now);
  const month = manilaMonthRange(now);
  const recentHoldCutoff = new Date(now.getTime() - 48 * 60 * 60 * 1000);

  const bookingWithClient = {
    id: bookings.id,
    startsAt: bookings.startsAt,
    status: bookings.status,
    holdExpiresAt: bookings.holdExpiresAt,
    meetUrl: bookings.meetUrl,
    pricePhp: bookings.pricePhp,
    clientName: clients.name,
    clientPhone: clients.phone,
  };

  const [nextCalls, awaiting, weekCount, monthRevenue, clientTotals] =
    await Promise.all([
      db
        .select(bookingWithClient)
        .from(bookings)
        .innerJoin(clients, eq(bookings.clientId, clients.id))
        .where(and(eq(bookings.status, "confirmed"), gt(bookings.endsAt, now)))
        .orderBy(asc(bookings.startsAt))
        .limit(5),
      // Held slots, plus holds that ran out in the last 48 h (a GCash payment may arrive late).
      db
        .select(bookingWithClient)
        .from(bookings)
        .innerJoin(clients, eq(bookings.clientId, clients.id))
        .where(
          and(
            inArray(bookings.status, ["pending_payment", "expired"]),
            gt(bookings.createdAt, recentHoldCutoff),
            gt(bookings.startsAt, now),
          ),
        )
        .orderBy(desc(bookings.createdAt)),
      db
        .select({ total: count() })
        .from(bookings)
        .where(
          and(
            inArray(bookings.status, [...PAID]),
            gte(bookings.startsAt, week.start),
            lt(bookings.startsAt, week.end),
          ),
        ),
      db
        .select({
          total: sql<number>`coalesce(sum(${bookings.pricePhp}), 0)`.mapWith(
            Number,
          ),
        })
        .from(bookings)
        .where(
          and(
            inArray(bookings.status, [...PAID]),
            gte(bookings.confirmedAt, month.start),
            lt(bookings.confirmedAt, month.end),
          ),
        ),
      db
        .select({
          total: count(),
          newThisMonth:
            sql<number>`count(*) filter (where ${clients.createdAt} >= ${month.start.toISOString()}::timestamptz)`.mapWith(
              Number,
            ),
        })
        .from(clients),
    ]);

  return {
    nextCalls,
    awaitingPayment: awaiting.map((b) => ({
      ...b,
      holdActive:
        b.status === "pending_payment" &&
        !!b.holdExpiresAt &&
        b.holdExpiresAt > now,
    })),
    callsThisWeek: weekCount[0]?.total ?? 0,
    revenueThisMonth: monthRevenue[0]?.total ?? 0,
    clientsTotal: clientTotals[0]?.total ?? 0,
    clientsNewThisMonth: clientTotals[0]?.newThisMonth ?? 0,
  };
}
