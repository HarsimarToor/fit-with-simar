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
