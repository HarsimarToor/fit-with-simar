import { bookingIdSchema } from "@/server/validation/booking";
import { getBookingForClient } from "@/server/services/booking.service";

/**
 * GET /api/bookings/:id → the booking's current status.
 * Part 3's "confirming your payment…" page asks this every few seconds.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!bookingIdSchema.safeParse(id).success) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const booking = await getBookingForClient(id);
  if (!booking) return Response.json({ error: "Not found" }, { status: 404 });

  return Response.json(booking, { headers: { "Cache-Control": "no-store" } });
}
