import { expireStaleHolds } from "@/server/services/booking.service";

/**
 * Cleanup job: marks unpaid holds as expired.
 *
 * Bookings already treat an old hold as free the moment it runs out, so this
 * only tidies the data. Vercel calls it on the schedule in vercel.json and
 * sends "Authorization: Bearer <CRON_SECRET>", so strangers can't trigger it.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const expired = await expireStaleHolds();
  return Response.json({ expired });
}
