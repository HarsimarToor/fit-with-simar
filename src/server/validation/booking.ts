import { z } from "zod";

/** What the booking form sends to POST /api/bookings. */
export const createBookingSchema = z.object({
  /** The chosen slot, exactly as /api/slots returned it ("2026-12-08T06:00:00.000Z"). */
  startsAt: z.iso.datetime(),
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name")
    .max(80, "That name is too long"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Please enter a valid email")),
  phone: z
    .string()
    .transform((value) => value.replace(/[\s()-]/g, ""))
    .pipe(
      z
        .string()
        .regex(/^\+?\d{10,15}$/, "Please enter a mobile number like 0917 123 4567"),
    ),
  topic: z.string().trim().max(500, "Please keep it under 500 characters").optional(),
  /** A hidden field people never see. Bots fill every field, so if it has text, it's a bot. */
  website: z.string().max(0).optional(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

/** Turns Zod's errors into { field: "message" } for the form. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = issue.path.join(".") || "form";
    errors[field] ??= issue.message;
  }
  return errors;
}

export const bookingIdSchema = z.uuid();
