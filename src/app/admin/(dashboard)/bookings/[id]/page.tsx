import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Notice } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { formatLongDate, formatShortDateTime, formatTime } from "@/lib/dates";
import { formatPeso } from "@/lib/utils";
import { getOpenSlots } from "@/server/services/availability.service";
import { getBookingDetail } from "@/server/services/booking.service";
import { bookingIdSchema } from "@/server/validation/booking";
import {
  cancelBookingAction,
  confirmBookingAction,
  markOutcomeAction,
  rescheduleAction,
} from "../../actions";

export const metadata: Metadata = { title: "Booking" };

export default async function BookingDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const { id } = await params;
  const { notice } = await searchParams;
  if (!bookingIdSchema.safeParse(id).success) notFound();

  const detail = await getBookingDetail(id);
  if (!detail) notFound();
  const { booking, client, service, payments } = detail;

  const now = new Date();
  const isPast = booking.endsAt <= now;
  const canConfirm = booking.status === "pending_payment" || booking.status === "expired";
  const canCancel = ["pending_payment", "confirmed", "expired"].includes(booking.status) && !isPast;
  const canMarkOutcome = booking.status === "confirmed" && booking.startsAt <= now;
  const canReschedule = booking.status === "confirmed" && !isPast;
  const openDays = canReschedule ? (await getOpenSlots({})).days.filter((d) => d.slots.length) : [];

  const rows: [string, React.ReactNode][] = [
    ["When", `${formatLongDate(booking.startsAt)} · ${formatTime(booking.startsAt)}–${formatTime(booking.endsAt)}`],
    ["Client", <Link key="c" href={`/admin/clients/${client.id}`} className="font-semibold underline">{client.name}</Link>],
    ["Email", <a key="e" href={`mailto:${client.email}`} className="underline break-all">{client.email}</a>],
    ["Mobile", <a key="p" href={`tel:${client.phone}`} className="underline">{client.phone}</a>],
    ["Service", `${service.name} · ${formatPeso(booking.pricePhp)}`],
    ["Wants help with", booking.topic || "—"],
    ["Booked", formatShortDateTime(booking.createdAt)],
  ];

  return (
    <>
      <Link href="/admin/bookings" className="mb-4 inline-block text-sm font-semibold text-muted hover:text-ink">
        ← Bookings
      </Link>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-extrabold">{client.name}</h1>
        <StatusBadge status={booking.status} />
      </div>
      <Notice code={notice} />

      <dl className="mb-6 divide-y divide-line rounded-2xl bg-white">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-1 px-4 py-3 sm:grid-cols-[10rem_1fr]">
            <dt className="text-sm text-muted">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        {booking.meetUrl && (
          <div className="grid gap-1 px-4 py-3 sm:grid-cols-[10rem_1fr]">
            <dt className="text-sm text-muted">Google Meet</dt>
            <dd>
              <a href={booking.meetUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline break-all">
                {booking.meetUrl}
              </a>
            </dd>
          </div>
        )}
      </dl>

      <section className="mb-6 rounded-2xl bg-white p-4">
        <h2 className="mb-3 font-bold">Actions</h2>
        <div className="flex flex-wrap gap-2">
          {canConfirm && (
            <form action={confirmBookingAction}>
              <input type="hidden" name="id" value={booking.id} />
              <ConfirmButton question={`Confirm this booking? Only do this once you've received ${formatPeso(booking.pricePhp)}.`}>
                Paid: confirm booking
              </ConfirmButton>
            </form>
          )}
          {canMarkOutcome && (
            <>
              <form action={markOutcomeAction}>
                <input type="hidden" name="id" value={booking.id} />
                <input type="hidden" name="outcome" value="completed" />
                <ConfirmButton>Call happened</ConfirmButton>
              </form>
              <form action={markOutcomeAction}>
                <input type="hidden" name="id" value={booking.id} />
                <input type="hidden" name="outcome" value="no_show" />
                <ConfirmButton variant="plain" question="Mark as a no-show?">
                  No-show
                </ConfirmButton>
              </form>
            </>
          )}
          {canCancel && (
            <form action={cancelBookingAction}>
              <input type="hidden" name="id" value={booking.id} />
              <ConfirmButton
                variant="danger"
                question="Cancel this booking? The slot opens again and Google tells the client."
              >
                Cancel booking
              </ConfirmButton>
            </form>
          )}
          {!canConfirm && !canMarkOutcome && !canCancel && (
            <p className="text-sm text-muted">No actions for this booking.</p>
          )}
        </div>
      </section>

      {canReschedule && (
        <section className="mb-6 rounded-2xl bg-white p-4">
          <h2 className="mb-1 font-bold">Reschedule</h2>
          <p className="mb-3 text-sm text-muted">Pick a new open time. Google emails the client the change.</p>
          {openDays.length === 0 ? (
            <p className="text-sm text-muted">No open times. Add hours first.</p>
          ) : (
            <form action={rescheduleAction} className="flex flex-wrap gap-2">
              <input type="hidden" name="id" value={booking.id} />
              <select
                name="startsAt"
                required
                className="min-h-11 min-w-0 flex-1 rounded-xl border-2 border-line bg-white px-3"
                defaultValue=""
              >
                <option value="" disabled>
                  Choose a time
                </option>
                {openDays.map((day) => (
                  <optgroup key={day.date} label={formatLongDate(day.slots[0])}>
                    {day.slots.map((slot) => (
                      <option key={slot} value={slot}>
                        {formatTime(slot)}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <ConfirmButton variant="plain" question="Move this booking to the selected time?">
                Move booking
              </ConfirmButton>
            </form>
          )}
        </section>
      )}

      <section className="rounded-2xl bg-white p-4">
        <h2 className="mb-2 font-bold">Payments</h2>
        {payments.length === 0 ? (
          <p className="text-sm text-muted">
            No online payment recorded{booking.status === "confirmed" ? " (confirmed manually)" : ""}.
          </p>
        ) : (
          <ul className="space-y-1 text-sm">
            {payments.map((p) => (
              <li key={p.id}>
                {formatShortDateTime(p.paidAt)} · {formatPeso(p.amountCentavos / 100)} · {p.method ?? "—"}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
