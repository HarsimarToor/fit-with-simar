import { z } from "zod";

/** Checks for the admin forms. Values arrive as text from <form>, so numbers are coerced. */

export const weeklyHoursSchema = z
  .object({
    weekday: z.coerce.number().int().min(0).max(6),
    startTime: z.string().regex(/^\d{2}:\d{2}$/, "Pick a start time"),
    endTime: z.string().regex(/^\d{2}:\d{2}$/, "Pick an end time"),
  })
  .refine((v) => v.endTime > v.startTime, { message: "End must be after start", path: ["endTime"] });

export const timeOffSchema = z
  .object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date"),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
    allDay: z.literal("on").optional(),
    startTime: z.string().optional(),
    endTime: z.string().optional(),
    reason: z.string().trim().max(200).optional(),
  });

export const settingsSchema = z.object({
  slotMinutes: z.coerce.number().int().min(15).max(240),
  bufferMinutes: z.coerce.number().int().min(0).max(120),
  minNoticeHours: z.coerce.number().int().min(0).max(168),
  maxDaysAhead: z.coerce.number().int().min(1).max(90),
  holdMinutes: z.coerce.number().int().min(5).max(120),
});

/** Empty box → null ("price shared after your call"); otherwise a whole peso amount. */
const optionalPrice = z.preprocess(
  (v) => (v === "" || v == null ? null : v),
  z.coerce.number().int().min(1, "Price must be at least ₱1").max(1_000_000).nullable(),
);

export const serviceSchema = z.object({
  name: z.string().trim().min(2, "Add a name").max(80),
  description: z.string().trim().max(400).default(""),
  pricePhp: optionalPrice,
  visible: z.preprocess((v) => v === "on", z.boolean()),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

/** Photo paths come from our own upload route: a random UUID + extension. */
const photoPath = z.string().regex(/^[0-9a-f-]{36}\.(webp|jpg|png)$/, "Add both photos");

export const testimonialSchema = z.object({
  firstName: z.string().trim().min(1, "Add their first name").max(40),
  months: z.coerce.number().int().min(1, "At least 1 month").max(120),
  quote: z.string().trim().min(5, "Add a short quote").max(400),
  beforePath: photoPath,
  afterPath: photoPath,
  visible: z.preprocess((v) => v === "on", z.boolean()),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  // The client must have agreed in writing before their photos go online.
  consent: z.literal("on", { error: "Tick the box to confirm they agreed" }),
});
