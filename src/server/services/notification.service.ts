import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { bookings, clients, services } from "@/db/schema";
import { site } from "@/config/site";
import { bookingConfirmedEmail } from "@/emails/booking-confirmed";
import { newBookingAlertEmail, paymentConflictEmail } from "@/emails/new-booking-alert";
import { formatLongDate, formatTime } from "@/lib/dates";
import { sendEmail } from "@/lib/email";
import { createCallEvent, isGoogleConfigured } from "@/lib/google-calendar";
import { buildIcs, icsAttachment } from "@/lib/ics";

async function loadBooking(bookingId: string) {
  const [row] = await getDb()
    .select({ booking: bookings, client: clients, service: services })
    .from(bookings)
    .innerJoin(clients, eq(bookings.clientId, clients.id))
    .innerJoin(services, eq(bookings.serviceId, services.id))
    .where(eq(bookings.id, bookingId));
  return row ?? null;
}

const whenText = (date: Date) => `${formatLongDate(date)} · ${formatTime(date)}`;

/**
 * Everything that happens after a booking is confirmed:
 *  1. create the Google Calendar event with a Meet link (Google invites the client)
 *  2. email you a "new booking" alert
 *  3. email the client a confirmation (works for all clients once your domain is verified)
 *
 * Each step is separate: if one fails (e.g. Google is down), the others still
 * run and the booking stays confirmed. Failures are logged for you to fix.
 */
export async function onBookingConfirmed(bookingId: string, via: "payment" | "manual") {
  const row = await loadBooking(bookingId);
  if (!row) return;
  const { booking, client, service } = row;
  let meetUrl = booking.meetUrl;

  // 1. Calendar event + Meet link (skip if a previous attempt already made one)
  if (!booking.googleEventId && isGoogleConfigured()) {
    try {
      const event = await createCallEvent({
        bookingId: booking.id,
        startsAt: booking.startsAt,
        endsAt: booking.endsAt,
        summary: `${service.name}: ${client.name}`,
        description: [
          `Client: ${client.name} (${client.email}, ${client.phone})`,
          `Wants help with: ${booking.topic || "(not filled in)"}`,
          `Booking: ${site.url}/booking/${booking.id}`,
        ].join("\n"),
        attendee: { email: client.email, name: client.name },
      });
      meetUrl = event.meetUrl;
      await getDb()
        .update(bookings)
        .set({ googleEventId: event.eventId, meetUrl: event.meetUrl })
        .where(eq(bookings.id, booking.id));
    } catch (error) {
      console.error("[confirm] Google Calendar event failed", error);
    }
  }

  const when = whenText(booking.startsAt);

  // 2. Alert you
  const coachEmail = process.env.COACH_NOTIFY_EMAIL;
  if (coachEmail) {
    try {
      await sendEmail({
        to: coachEmail,
        replyTo: client.email,
        ...newBookingAlertEmail({
          clientName: client.name,
          clientEmail: client.email,
          clientPhone: client.phone,
          when,
          topic: booking.topic,
          pricePhp: booking.pricePhp,
          via,
          meetUrl,
        }),
      });
    } catch (error) {
      console.error("[confirm] Coach alert email failed", error);
    }
  }

  // 3. Confirm to the client
  try {
    const bookingUrl = `${site.url}/booking/${booking.id}`;
    const ics = buildIcs({
      uid: booking.id,
      startsAt: booking.startsAt,
      endsAt: booking.endsAt,
      title: `${service.name} with ${site.coach}`,
      description: meetUrl ? `Join: ${meetUrl}` : `Your booking: ${bookingUrl}`,
      url: meetUrl,
    });
    await sendEmail({
      to: client.email,
      replyTo: coachEmail,
      attachments: [icsAttachment(ics)],
      ...bookingConfirmedEmail({
        firstName: client.name.split(" ")[0],
        when,
        minutes: Math.round((booking.endsAt.getTime() - booking.startsAt.getTime()) / 60000),
        meetUrl,
        bookingUrl,
        rescheduleHours: site.policies.rescheduleHours,
      }),
    });
  } catch (error) {
    // Expected until your domain is verified in Resend (it can only email you).
    console.warn("[confirm] Client confirmation email not sent", error);
  }
}

/** Tells you a payment came in for a slot someone else got first. */
export async function onPaymentConflict(bookingId: string) {
  const row = await loadBooking(bookingId);
  const coachEmail = process.env.COACH_NOTIFY_EMAIL;
  if (!row || !coachEmail) return;
  try {
    await sendEmail({
      to: coachEmail,
      ...paymentConflictEmail({
        clientName: row.client.name,
        clientEmail: row.client.email,
        when: whenText(row.booking.startsAt),
      }),
    });
  } catch (error) {
    console.error("[payment] Conflict alert email failed", error);
  }
}
