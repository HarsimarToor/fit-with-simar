import { ButtonLink } from "@/components/ui/button-link";
import { Check, Clock, Video } from "@/components/ui/icons";
import { site } from "@/config/site";
import { formatLongDate, formatTime } from "@/lib/dates";
import { formatPeso } from "@/lib/utils";
import type { ClientBooking } from "@/server/services/booking.service";
import { HoldCountdown } from "./hold-countdown";

/** The booking page's main card. What it says depends on the booking's status. */
export function BookingStatus({ booking }: { booking: ClientBooking }) {
  const when = `${formatLongDate(booking.startsAt)} · ${formatTime(booking.startsAt)}`;

  const summary = (
    <div className="mt-6 rounded-2xl bg-mist p-5">
      <p className="font-display text-lg font-extrabold">{when}</p>
      <p className="mt-1 text-muted">
        {booking.serviceName} · Google Meet · {formatPeso(booking.pricePhp)}
      </p>
    </div>
  );

  if (booking.status === "pending_payment" && booking.holdExpiresAt) {
    return (
      <div>
        <p className="inline-flex items-center gap-2 rounded-full bg-volt px-3 py-1 text-sm font-semibold text-volt-ink">
          <Clock size={16} /> Slot held for <HoldCountdown expiresAt={booking.holdExpiresAt.toISOString()} />
        </p>
        <h1 className="font-display mt-4 text-3xl font-extrabold">
          Almost there, {booking.firstName}.
        </h1>
        <p className="mt-2 text-muted">
          Your time is reserved while you pay. Online payment (GCash, Maya or card) is being
          set up; for now, message me on Facebook to pay and confirm.
        </p>
        {summary}
        <ButtonLink href={site.contact.facebook} external className="mt-6 w-full">
          Message me to pay
        </ButtonLink>
      </div>
    );
  }

  if (booking.status === "confirmed") {
    return (
      <div>
        <p className="inline-flex items-center gap-2 rounded-full bg-ink px-3 py-1 text-sm font-semibold text-volt">
          <Check size={16} strokeWidth={3} /> Confirmed
        </p>
        <h1 className="font-display mt-4 text-3xl font-extrabold">
          You&apos;re booked, {booking.firstName}!
        </h1>
        <p className="mt-2 text-muted">A confirmation with the call link is in your email.</p>
        {summary}
        {booking.meetUrl && (
          <ButtonLink href={booking.meetUrl} external className="mt-6 w-full">
            <Video size={18} /> Join on Google Meet
          </ButtonLink>
        )}
      </div>
    );
  }

  const messages: Record<string, { title: string; text: string }> = {
    expired: {
      title: "This hold has expired",
      text: "The 15 minutes to pay ran out, so the slot was released. You can pick a time again.",
    },
    cancelled: { title: "This booking was cancelled", text: "You can book a new time any time." },
    completed: { title: "This call has happened", text: "Thanks for the call! Book another any time." },
    no_show: { title: "This call was missed", text: "You can book a new time any time." },
  };
  const message = messages[booking.status] ?? messages.cancelled;

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold">{message.title}</h1>
      <p className="mt-2 text-muted">{message.text}</p>
      {summary}
      <ButtonLink href="/book" className="mt-6 w-full">
        Book a new time
      </ButtonLink>
    </div>
  );
}
