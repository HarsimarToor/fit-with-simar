import { createBookingSchema, fieldErrors } from "@/server/validation/booking";
import { createHold, SlotUnavailableError } from "@/server/services/booking.service";

/**
 * POST /api/bookings → hold a slot.
 * Body: { startsAt, name, email, phone, topic? }
 * Answers 201 { id } · 400 { errors } · 409 { error } when the slot was taken.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = createBookingSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json({ errors: fieldErrors(parsed.error) }, { status: 400 });
  }

  try {
    const booking = await createHold(parsed.data);
    // Part 3 will also return the PayMongo checkout URL here.
    return Response.json({ id: booking.id }, { status: 201 });
  } catch (error) {
    if (error instanceof SlotUnavailableError) {
      return Response.json({ error: error.message }, { status: 409 });
    }
    console.error("Booking failed", error);
    return Response.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
