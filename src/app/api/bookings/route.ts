import { site } from "@/config/site";
import { createCheckoutSession, paymentsEnabled } from "@/lib/paymongo";
import { createBookingSchema, fieldErrors } from "@/server/validation/booking";
import {
  attachCheckout,
  createHold,
  releaseHold,
  SlotUnavailableError,
} from "@/server/services/booking.service";

/**
 * POST /api/bookings → hold a slot, and (once payments are on) open checkout.
 * Body: { startsAt, name, email, phone, topic? }
 * Answers 201 { id, checkoutUrl? } · 400 { errors } · 409 { error } when taken.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = createBookingSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json({ errors: fieldErrors(parsed.error) }, { status: 400 });
  }

  let hold: Awaited<ReturnType<typeof createHold>>;
  try {
    hold = await createHold(parsed.data);
  } catch (error) {
    if (error instanceof SlotUnavailableError) {
      return Response.json({ error: error.message }, { status: 409 });
    }
    console.error("Booking failed", error);
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }

  const bookingId = hold.id;
  if (!paymentsEnabled()) {
    // No payment provider yet: the booking page asks them to message you.
    return Response.json({ id: bookingId }, { status: 201 });
  }

  try {
    const checkout = await createCheckoutSession({
      bookingId,
      amountPhp: hold.pricePhp,
      itemName: hold.serviceName,
      description: `${hold.serviceName} with ${site.coach}`,
      customer: { name: parsed.data.name, email: parsed.data.email, phone: parsed.data.phone },
      successUrl: `${site.url}/booking/${bookingId}?paid=1`,
      cancelUrl: `${site.url}/booking/${bookingId}`,
    });
    await attachCheckout(bookingId, checkout);
    return Response.json({ id: bookingId, checkoutUrl: checkout.checkoutUrl }, { status: 201 });
  } catch (error) {
    console.error("Checkout creation failed", error);
    await releaseHold(bookingId);
    return Response.json(
      { error: "Payment is unavailable right now. Please try again in a few minutes." },
      { status: 502 },
    );
  }
}
