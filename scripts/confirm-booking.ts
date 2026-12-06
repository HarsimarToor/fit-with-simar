/**
 * Confirms a booking by hand, exactly as a successful payment would:
 * marks it confirmed, creates the Google Meet event and sends the emails.
 *
 *   pnpm booking:confirm <booking-id>
 *
 * Use it to test Part 3 before payments are switched on, or to confirm someone
 * who paid you directly by GCash. (The admin page in Part 4 gets a button for this.)
 * The booking id is the last part of the booking page URL: /booking/<id>.
 */
import { closeDb } from "@/db";
import { confirmBooking } from "@/server/services/booking.service";
import { onBookingConfirmed } from "@/server/services/notification.service";

async function main() {
  const bookingId = process.argv[2];
  if (!bookingId) throw new Error("Usage: pnpm booking:confirm <booking-id>");

  const result = await confirmBooking(bookingId);
  console.log(`Result: ${result.outcome}`);

  if (result.outcome === "confirmed") {
    await onBookingConfirmed(bookingId, "manual");
    console.log("✓ Calendar event and emails done (see any warnings above).");
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
