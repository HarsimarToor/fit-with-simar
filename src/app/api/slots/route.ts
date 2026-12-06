import type { NextRequest } from "next/server";
import { isDateString } from "@/lib/dates";
import { getOpenSlots } from "@/server/services/availability.service";

/**
 * GET /api/slots → every open slot from today to the end of the booking window.
 * Optional: ?from=2026-12-08&days=7
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const from = params.get("from");
  const daysParam = params.get("days");

  if (from && !isDateString(from)) {
    return Response.json({ error: "from must look like 2026-12-08" }, { status: 400 });
  }
  const days = daysParam ? Math.min(Math.max(Number(daysParam) || 1, 1), 31) : undefined;

  const result = await getOpenSlots({ fromDate: from ?? undefined, days });

  return Response.json(result, {
    // Never cache: slots change the moment someone books.
    headers: { "Cache-Control": "no-store" },
  });
}
