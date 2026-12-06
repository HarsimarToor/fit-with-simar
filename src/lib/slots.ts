import { addDays, manilaToUtc, weekdayOf } from "./dates";

/**
 * Turns your weekly hours into the list of times people can book.
 *
 * This is a "pure" function: it only uses what it's given (no database, no
 * clock), so it's easy to test. See tests/unit/slots.test.ts.
 */

export type WeeklyRule = { weekday: number; startTime: string; endTime: string };
export type BusyPeriod = { startsAt: Date; endsAt: Date };
export type SlotRules = {
  slotMinutes: number;
  bufferMinutes: number;
  minNoticeHours: number;
  maxDaysAhead: number;
};
export type DaySlots = { date: string; slots: string[] };

type Input = {
  fromDate: string; // "YYYY-MM-DD", Manila
  days: number;
  rules: WeeklyRule[];
  busy: BusyPeriod[]; // bookings and blocked time
  settings: SlotRules;
  now: Date;
};

const MINUTE = 60 * 1000;

export function generateSlots({ fromDate, days, rules, busy, settings, now }: Input): DaySlots[] {
  const slotMs = settings.slotMinutes * MINUTE;
  const bufferMs = settings.bufferMinutes * MINUTE;
  const earliest = now.getTime() + settings.minNoticeHours * 60 * MINUTE;
  const latest = now.getTime() + settings.maxDaysAhead * 24 * 60 * MINUTE;

  const isFree = (start: number) => {
    const end = start + slotMs;
    // A slot clashes if it overlaps a busy period, including the buffer around it.
    return busy.every(
      (b) => end <= b.startsAt.getTime() - bufferMs || start >= b.endsAt.getTime() + bufferMs,
    );
  };

  const result: DaySlots[] = [];

  for (let i = 0; i < days; i++) {
    const date = addDays(fromDate, i);
    const weekday = weekdayOf(date);
    const starts = new Set<number>();

    for (const rule of rules.filter((r) => r.weekday === weekday)) {
      const blockStart = manilaToUtc(date, rule.startTime).getTime();
      const blockEnd = manilaToUtc(date, rule.endTime).getTime();

      for (let t = blockStart; t + slotMs <= blockEnd; t += slotMs + bufferMs) {
        if (t >= earliest && t <= latest && isFree(t)) starts.add(t);
      }
    }

    result.push({
      date,
      slots: [...starts].sort((a, b) => a - b).map((t) => new Date(t).toISOString()),
    });
  }

  return result;
}
