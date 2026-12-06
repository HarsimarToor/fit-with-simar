import { desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { bookings, clients } from "@/db/schema";

const PAID_STATUSES = sql`('confirmed', 'completed', 'no_show')`;

/** Everyone who has booked, with how many calls and how much they've paid. */
export async function listClients() {
  return getDb()
    .select({
      id: clients.id,
      name: clients.name,
      email: clients.email,
      phone: clients.phone,
      createdAt: clients.createdAt,
      calls: sql<number>`count(${bookings.id}) filter (where ${bookings.status} in ${PAID_STATUSES})`.mapWith(Number),
      totalPaid: sql<number>`coalesce(sum(${bookings.pricePhp}) filter (where ${bookings.status} in ${PAID_STATUSES}), 0)`.mapWith(Number),
      lastCall: sql<Date | null>`max(${bookings.startsAt}) filter (where ${bookings.status} in ${PAID_STATUSES})`.mapWith((v) => (v ? new Date(v) : null)),
    })
    .from(clients)
    .leftJoin(bookings, eq(bookings.clientId, clients.id))
    .groupBy(clients.id)
    .orderBy(desc(clients.createdAt));
}

export async function getClientDetail(id: string) {
  const db = getDb();
  const [client] = await db.select().from(clients).where(eq(clients.id, id));
  if (!client) return null;

  const history = await db
    .select({
      id: bookings.id,
      startsAt: bookings.startsAt,
      status: bookings.status,
      topic: bookings.topic,
      pricePhp: bookings.pricePhp,
    })
    .from(bookings)
    .where(eq(bookings.clientId, id))
    .orderBy(desc(bookings.startsAt));

  return { client, history };
}

/** Your private notes about a client (never shown to them). */
export async function updateClientNotes(id: string, notes: string) {
  await getDb()
    .update(clients)
    .set({ notes: notes.trim() || null })
    .where(eq(clients.id, id));
}
