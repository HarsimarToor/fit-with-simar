/**
 * Time helpers for Philippine time (Asia/Manila).
 *
 * The database stores exact instants in UTC. People think in local dates and
 * times. These functions convert between the two.
 *
 * The Philippines is always UTC+8 (no daylight saving), so the conversion is a
 * fixed 8 hours. Dates are passed around as "YYYY-MM-DD" strings so a date
 * never shifts by accident.
 */

export const TIMEZONE = "Asia/Manila";
const OFFSET_MS = 8 * 60 * 60 * 1000;

/** "2026-12-08" + "17:00" (Manila) → the exact instant (a Date). */
export function manilaToUtc(date: string, time: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  return new Date(Date.UTC(year, month - 1, day, hour, minute) - OFFSET_MS);
}

/** An instant → its date in Manila, "YYYY-MM-DD". */
export function manilaDateOf(instant: Date): string {
  return new Date(instant.getTime() + OFFSET_MS).toISOString().slice(0, 10);
}

/** Today's date in Manila. */
export function todayInManila(now: Date = new Date()): string {
  return manilaDateOf(now);
}

/** 0 = Sunday … 6 = Saturday, for a "YYYY-MM-DD" date. */
export function weekdayOf(date: string): number {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

/** "2026-12-08" + 3 → "2026-12-11" */
export function addDays(date: string, days: number): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

export function isDateString(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

const timeFormat = new Intl.DateTimeFormat("en-PH", {
  timeZone: TIMEZONE,
  hour: "numeric",
  minute: "2-digit",
});

const longDateFormat = new Intl.DateTimeFormat("en-PH", {
  timeZone: TIMEZONE,
  weekday: "long",
  month: "long",
  day: "numeric",
});

/** "5:00 PM" */
export function formatTime(instant: Date | string): string {
  return timeFormat.format(new Date(instant));
}

/** "Tuesday, December 8" */
export function formatLongDate(instant: Date | string): string {
  return longDateFormat.format(new Date(instant));
}

/** For a "YYYY-MM-DD" date: { weekday: "Tue", day: "8", month: "Dec" } */
export function dateParts(date: string) {
  const noonManila = manilaToUtc(date, "12:00");
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-PH", { timeZone: TIMEZONE, ...options }).format(noonManila);
  return {
    weekday: part({ weekday: "short" }),
    day: part({ day: "numeric" }),
    month: part({ month: "short" }),
  };
}

const shortFormat = new Intl.DateTimeFormat("en-PH", {
  timeZone: TIMEZONE,
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

/** "Mon, Dec 7, 3:00 PM" */
export function formatShortDateTime(instant: Date | string): string {
  return shortFormat.format(new Date(instant));
}

/** Start of this week (Monday 00:00 Manila) and of next week, as instants. */
export function manilaWeekRange(now: Date = new Date()) {
  const today = manilaDateOf(now);
  const daysSinceMonday = (weekdayOf(today) + 6) % 7;
  const monday = addDays(today, -daysSinceMonday);
  return { start: manilaToUtc(monday, "00:00"), end: manilaToUtc(addDays(monday, 7), "00:00") };
}

/** Start of this month and of next month (Manila), as instants. */
export function manilaMonthRange(now: Date = new Date()) {
  const [year, month] = manilaDateOf(now).split("-").map(Number);
  const first = `${year}-${String(month).padStart(2, "0")}-01`;
  const next = month === 12 ? `${year + 1}-01-01` : `${year}-${String(month + 1).padStart(2, "0")}-01`;
  return { start: manilaToUtc(first, "00:00"), end: manilaToUtc(next, "00:00") };
}

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
