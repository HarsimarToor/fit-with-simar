import { boolean, integer, pgEnum, pgTable, text, uuid } from "drizzle-orm/pg-core";

export const serviceKind = pgEnum("service_kind", ["call", "plan", "link"]);

/** What you sell: the Assessment Call (bookable) and the plans (shown only). */
export const services = pgTable("services", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** Short unique code used in code, e.g. "assessment-call". */
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  /** null = "price shared after your call" */
  pricePhp: integer("price_php"),
  durationMinutes: integer("duration_minutes"),
  kind: serviceKind("kind").notNull(),
  /** true only for things people can book on /book */
  bookable: boolean("bookable").notNull().default(false),
  visible: boolean("visible").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});
