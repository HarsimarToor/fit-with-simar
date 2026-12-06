import { and, asc, eq, gt, lt, or } from "drizzle-orm";
import { getDb } from "@/db";
import { availabilityRules, blockedTimes, bookings, settings } from "@/db/schema";
import { addDays, manilaDateOf, manilaToUtc, todayInManila } from "@/lib/dates";
import { generateSlots, type DaySlots, type SlotRules } from "@/lib/slots";

export const DEFAULT_SETTINGS = {
  slotMinutes: 60,
  bufferMinutes: 0,
  minNoticeHours: 12,
  maxDaysAhead: 21,
  holdMinutes: 15,
};

export async function getSettings() {
  const db = getDb();
  const [row] = await db.select().from(settings).where(eq(settings.id, 1));
  return row ?? { id: 1, ...DEFAULT_SETTINGS };
}

/**
 * Open slots from `fromDate` for `days` days.
 * Loads your hours, time off and existing bookings, then lets lib/slots do the maths.
 */
export async function getOpenSlots(options: {
  fromDate?: string;
  days?: number;
  now?: Date;
}): Promise<{ days: DaySlots[]; slotMinutes: number }> {
  const db = getDb();
  const now = options.now ?? new Date();
  const config = await getSettings();
  const fromDate = options.fromDate ?? todayInManila(now);
  const days = options.days ?? config.maxDaysAhead + 1;

  const rangeStart = manilaToUtc(fromDate, "00:00");
  const rangeEnd = manilaToUtc(addDays(fromDate, days), "00:00");

  const [rules, blocked, active] = await Promise.all([
    db.select().from(availabilityRules),
    db
      .select({ startsAt: blockedTimes.startsAt, endsAt: blockedTimes.endsAt })
      .from(blockedTimes)
      .where(and(lt(blockedTimes.startsAt, rangeEnd), gt(blockedTimes.endsAt, rangeStart))),
    db
      .select({ startsAt: bookings.startsAt, endsAt: bookings.endsAt })
      .from(bookings)
      .where(
        and(
          lt(bookings.startsAt, rangeEnd),
          gt(bookings.endsAt, rangeStart),
          // Busy = paid, or held and the hold hasn't run out yet.
          or(
            eq(bookings.status, "confirmed"),
            and(eq(bookings.status, "pending_payment"), gt(bookings.holdExpiresAt, now)),
          ),
        ),
      ),
  ]);

  const slotRules: SlotRules = {
    slotMinutes: config.slotMinutes,
    bufferMinutes: config.bufferMinutes,
    minNoticeHours: config.minNoticeHours,
    maxDaysAhead: config.maxDaysAhead,
  };

  return {
    slotMinutes: config.slotMinutes,
    days: generateSlots({
      fromDate,
      days,
      rules: rules.map((r) => ({
        weekday: r.weekday,
        startTime: r.startTime,
        endTime: r.endTime,
      })),
      busy: [...blocked, ...active],
      settings: slotRules,
      now,
    }),
  };
}

/** true if `startsAt` (ISO) is one of the currently open slots. */
export async function isSlotOpen(startsAt: string, now = new Date()) {
  const instant = new Date(startsAt);
  const { days } = await getOpenSlots({
    fromDate: manilaDateOf(instant),
    days: 1,
    now,
  });
  return days[0]?.slots.includes(instant.toISOString()) ?? false;
}


// ── Admin: editing your hours, time off and booking rules ──────────────

export async function listAvailability(now = new Date()) {
  const db = getDb();
  const [rules, timeOff, config] = await Promise.all([
    db.select().from(availabilityRules).orderBy(asc(availabilityRules.weekday), asc(availabilityRules.startTime)),
    db.select().from(blockedTimes).where(gt(blockedTimes.endsAt, now)).orderBy(asc(blockedTimes.startsAt)),
    getSettings(),
  ]);
  return { rules, timeOff, settings: config };
}

export async function addWeeklyHours(weekday: number, startTime: string, endTime: string) {
  await getDb().insert(availabilityRules).values({ weekday, startTime, endTime });
}

export async function removeWeeklyHours(id: number) {
  await getDb().delete(availabilityRules).where(eq(availabilityRules.id, id));
}

export async function addTimeOff(startsAt: Date, endsAt: Date, reason: string | null) {
  await getDb().insert(blockedTimes).values({ startsAt, endsAt, reason });
}

export async function removeTimeOff(id: string) {
  await getDb().delete(blockedTimes).where(eq(blockedTimes.id, id));
}

export async function saveSettings(values: typeof DEFAULT_SETTINGS) {
  await getDb()
    .insert(settings)
    .values({ id: 1, ...values })
    .onConflictDoUpdate({ target: settings.id, set: values });
}
