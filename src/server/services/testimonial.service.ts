import { asc, desc, eq } from "drizzle-orm";
import { cache } from "react";
import { getDb } from "@/db";
import { testimonials } from "@/db/schema";
import { publicPhotoUrl } from "@/lib/storage";

/** Client results (before/after photos + quote), edited in Admin → Results. */

const order = [asc(testimonials.sortOrder), desc(testimonials.createdAt)] as const;

/** Visible results for the home page, with photo URLs ready for <Image>. */
export const listPublicResults = cache(async () => {
  const rows = await getDb()
    .select()
    .from(testimonials)
    .where(eq(testimonials.visible, true))
    .orderBy(...order);
  return rows.map((row) => ({
    id: row.id,
    firstName: row.firstName,
    months: row.months,
    quote: row.quote,
    beforeSrc: publicPhotoUrl(row.beforePath),
    afterSrc: publicPhotoUrl(row.afterPath),
  }));
});

export async function listTestimonials() {
  return getDb().select().from(testimonials).orderBy(...order);
}

export async function getTestimonial(id: string) {
  const [row] = await getDb().select().from(testimonials).where(eq(testimonials.id, id));
  return row ?? null;
}

export type TestimonialInput = {
  firstName: string;
  months: number;
  quote: string;
  beforePath: string;
  afterPath: string;
  visible: boolean;
  sortOrder: number;
};

export async function createTestimonial(input: TestimonialInput) {
  await getDb()
    .insert(testimonials)
    .values({ ...input, consentAt: new Date() });
}

/** Saves the changes and returns the photo paths that were replaced (to delete them). */
export async function updateTestimonial(id: string, input: TestimonialInput) {
  const current = await getTestimonial(id);
  if (!current) return null;
  await getDb().update(testimonials).set(input).where(eq(testimonials.id, id));
  return [current.beforePath, current.afterPath].filter(
    (path) => path !== input.beforePath && path !== input.afterPath,
  );
}

/** Deletes the row and returns its photo paths (to delete them from storage). */
export async function deleteTestimonial(id: string) {
  const [row] = await getDb().delete(testimonials).where(eq(testimonials.id, id)).returning();
  return row ? [row.beforePath, row.afterPath] : [];
}
