import { and, asc, eq } from "drizzle-orm";
import { cache } from "react";
import { getDb } from "@/db";
import { services } from "@/db/schema";
import { getSettings } from "./availability.service";

/**
 * What you sell, read from the `services` table (edited in Admin → Services).
 * The public pages and the booking checkout both read from here, so a price
 * change in the admin changes what the site shows AND what clients pay.
 */

export type PublicCatalog = Awaited<ReturnType<typeof getPublicCatalog>>;

/**
 * The Assessment Call and the visible plans, for the public pages.
 * `cache` = asked for many times while drawing one page (layout, hero,
 * price card…), but the database is queried only once.
 */
export const getPublicCatalog = cache(async () => {
  const db = getDb();
  const [rows, config] = await Promise.all([
    db.select().from(services).orderBy(asc(services.sortOrder), asc(services.name)),
    getSettings(),
  ]);

  const call = rows.find((row) => row.kind === "call" && row.bookable);
  if (!call || call.pricePhp == null) {
    throw new Error("No bookable call with a price. Run `pnpm db:seed`, then set the price in Admin → Services.");
  }

  return {
    call: {
      name: call.name,
      description: call.description,
      pricePhp: call.pricePhp,
      // The real call length is the booking rule in Admin → Hours, so it's read from there.
      minutes: config.slotMinutes,
    },
    plans: rows
      .filter((row) => row.kind === "plan" && row.visible)
      .map((row) => ({
        id: row.id,
        name: row.name,
        description: row.description,
        pricePhp: row.pricePhp,
      })),
  };
});

// ── Admin ──────────────────────────────────────────────────────────────

export async function listServices() {
  return getDb().select().from(services).orderBy(asc(services.sortOrder), asc(services.name));
}

export type ServiceInput = {
  name: string;
  description: string;
  pricePhp: number | null;
  visible: boolean;
  sortOrder: number;
};

/** Returns false when the change isn't allowed (the call must always have a price). */
export async function updateService(id: string, input: ServiceInput) {
  const db = getDb();
  const [current] = await db.select().from(services).where(eq(services.id, id));
  if (!current) return false;

  if (current.kind === "call") {
    if (input.pricePhp == null) return false;
    // The call is the one thing people can book: it can't be hidden.
    await db
      .update(services)
      .set({ name: input.name, description: input.description, pricePhp: input.pricePhp, sortOrder: input.sortOrder })
      .where(eq(services.id, id));
    return true;
  }

  await db.update(services).set(input).where(eq(services.id, id));
  return true;
}

export async function addPlan(input: ServiceInput) {
  const slug = `${input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40) || "plan"}-${crypto.randomUUID().slice(0, 6)}`;
  await getDb()
    .insert(services)
    .values({ ...input, slug, kind: "plan", bookable: false });
}

/** Only plans can be deleted. The Assessment Call stays (bookings point to it). */
export async function deletePlan(id: string) {
  await getDb()
    .delete(services)
    .where(and(eq(services.id, id), eq(services.kind, "plan")));
}
