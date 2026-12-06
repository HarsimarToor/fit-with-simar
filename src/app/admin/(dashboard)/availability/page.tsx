import type { Metadata } from "next";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Notice, PageHeader } from "@/components/admin/page-header";
import { formatShortDateTime, WEEKDAYS } from "@/lib/dates";
import { listAvailability } from "@/server/services/availability.service";
import {
  addHoursAction,
  addTimeOffAction,
  removeHoursAction,
  removeTimeOffAction,
  saveSettingsAction,
} from "../actions";

export const metadata: Metadata = { title: "Hours & time off" };

const field = "min-h-11 rounded-xl border-2 border-line bg-white px-3 text-base outline-none focus:border-ink";
const hhmm = (time: string) => time.slice(0, 5); // "14:00:00" → "14:00"

// Monday first, the way people read a week.
const weekOrder = [1, 2, 3, 4, 5, 6, 0];

export default async function AvailabilityPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const { notice } = await searchParams;
  const { rules, timeOff, settings } = await listAvailability();

  return (
    <>
      <PageHeader title="Hours & time off" />
      <Notice code={notice} />

      <section className="mb-6 rounded-2xl bg-white p-4">
        <h2 className="font-bold">Weekly hours</h2>
        <p className="mb-3 text-sm text-muted">Philippine time. Clients can only book inside these hours.</p>
        <ul className="mb-4 divide-y divide-line">
          {weekOrder.map((weekday) => {
            const blocks = rules.filter((r) => r.weekday === weekday);
            return (
              <li key={weekday} className="flex flex-wrap items-center gap-2 py-2">
                <span className="w-24 shrink-0 font-semibold">{WEEKDAYS[weekday]}</span>
                {blocks.length === 0 && <span className="text-sm text-muted">Closed</span>}
                {blocks.map((block) => (
                  <form key={block.id} action={removeHoursAction} className="inline-flex">
                    <input type="hidden" name="id" value={block.id} />
                    <span className="inline-flex items-center gap-1 rounded-full bg-mist py-1 pr-1 pl-3 text-sm font-medium">
                      {hhmm(block.startTime)}–{hhmm(block.endTime)}
                      <button
                        type="submit"
                        aria-label={`Remove ${WEEKDAYS[weekday]} ${hhmm(block.startTime)}–${hhmm(block.endTime)}`}
                        className="flex size-7 items-center justify-center rounded-full hover:bg-white"
                      >
                        ×
                      </button>
                    </span>
                  </form>
                ))}
              </li>
            );
          })}
        </ul>
        <form action={addHoursAction} className="flex flex-wrap items-end gap-2">
          <label className="flex flex-col text-sm font-semibold">
            Day
            <select name="weekday" className={field} defaultValue="1">
              {weekOrder.map((d) => (
                <option key={d} value={d}>
                  {WEEKDAYS[d]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col text-sm font-semibold">
            From
            <input type="time" name="startTime" defaultValue="14:00" step={900} className={field} required />
          </label>
          <label className="flex flex-col text-sm font-semibold">
            To
            <input type="time" name="endTime" defaultValue="20:00" step={900} className={field} required />
          </label>
          <ConfirmButton>Add hours</ConfirmButton>
        </form>
      </section>

      <section className="mb-6 rounded-2xl bg-white p-4">
        <h2 className="font-bold">Time off</h2>
        <p className="mb-3 text-sm text-muted">Exams, trips, rest days: nobody can book these times.</p>
        {timeOff.length > 0 && (
          <ul className="mb-4 divide-y divide-line">
            {timeOff.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 py-2">
                <span className="min-w-0">
                  <span className="block text-sm font-medium">
                    {formatShortDateTime(t.startsAt)} → {formatShortDateTime(t.endsAt)}
                  </span>
                  {t.reason && <span className="block truncate text-sm text-muted">{t.reason}</span>}
                </span>
                <form action={removeTimeOffAction}>
                  <input type="hidden" name="id" value={t.id} />
                  <ConfirmButton variant="plain">Remove</ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
        )}
        <form action={addTimeOffAction} className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col text-sm font-semibold">
            From date
            <input type="date" name="date" className={field} required />
          </label>
          <label className="flex flex-col text-sm font-semibold">
            To date (optional, for several days)
            <input type="date" name="endDate" className={field} />
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2">
            <input type="checkbox" name="allDay" defaultChecked className="size-5" />
            Whole day(s)
          </label>
          <label className="flex flex-col text-sm font-semibold">
            Or just from (same day)
            <input type="time" name="startTime" step={900} className={field} />
          </label>
          <label className="flex flex-col text-sm font-semibold">
            Until
            <input type="time" name="endTime" step={900} className={field} />
          </label>
          <label className="flex flex-col text-sm font-semibold sm:col-span-2">
            Reason (only you see it)
            <input type="text" name="reason" maxLength={200} className={field} />
          </label>
          <div className="sm:col-span-2">
            <ConfirmButton>Add time off</ConfirmButton>
          </div>
        </form>
        <p className="mt-2 text-xs text-muted">
          For part of a day, untick &quot;Whole day&quot; and set the times. Existing bookings aren&apos;t cancelled.
        </p>
      </section>

      <section className="rounded-2xl bg-white p-4">
        <h2 className="mb-3 font-bold">Booking rules</h2>
        <form action={saveSettingsAction} className="grid gap-3 sm:grid-cols-2">
          {(
            [
              ["slotMinutes", "Call length (minutes)", settings.slotMinutes],
              ["bufferMinutes", "Break between calls (minutes)", settings.bufferMinutes],
              ["minNoticeHours", "Minimum notice (hours)", settings.minNoticeHours],
              ["maxDaysAhead", "Bookable up to (days ahead)", settings.maxDaysAhead],
              ["holdMinutes", "Time to pay (minutes)", settings.holdMinutes],
            ] as const
          ).map(([name, label, value]) => (
            <label key={name} className="flex flex-col text-sm font-semibold">
              {label}
              <input type="number" name={name} defaultValue={value} min={0} inputMode="numeric" className={field} required />
            </label>
          ))}
          <div className="sm:col-span-2">
            <ConfirmButton question="Save the booking rules? They apply to new bookings straight away.">
              Save rules
            </ConfirmButton>
          </div>
        </form>
      </section>
    </>
  );
}
