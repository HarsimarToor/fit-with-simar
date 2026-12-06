"use server";

/**
 * Server Actions: functions that run on the server but are called straight
 * from a <form action={…}> in the admin pages. No API route needed.
 *
 * Every action starts with requireAdmin(): a form can be submitted by anyone
 * who finds the page, so the check must happen here, on the server.
 */

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addDays, manilaToUtc } from "@/lib/dates";
import { requireAdmin } from "@/lib/require-admin";
import {
  addTimeOff,
  addWeeklyHours,
  removeTimeOff,
  removeWeeklyHours,
  saveSettings,
} from "@/server/services/availability.service";
import {
  cancelBooking,
  confirmBooking,
  markCallOutcome,
  rescheduleBooking,
  SlotUnavailableError,
} from "@/server/services/booking.service";
import { updateClientNotes } from "@/server/services/client.service";
import { onBookingConfirmed } from "@/server/services/notification.service";
import { settingsSchema, timeOffSchema, weeklyHoursSchema } from "@/server/validation/admin";

function refreshAdmin() {
  revalidatePath("/admin", "layout");
}

// ── Bookings ───────────────────────────────────────────────────────────

export async function confirmBookingAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const result = await confirmBooking(id);
  if (result.outcome === "confirmed") await onBookingConfirmed(id, "manual");
  refreshAdmin();
  redirect(`/admin/bookings/${id}?notice=${result.outcome}`);
}

export async function cancelBookingAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await cancelBooking(id);
  refreshAdmin();
  redirect(`/admin/bookings/${id}?notice=cancelled`);
}

export async function markOutcomeAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const outcome = formData.get("outcome") === "no_show" ? "no_show" : "completed";
  await markCallOutcome(id, outcome);
  refreshAdmin();
  redirect(`/admin/bookings/${id}`);
}

export async function rescheduleAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const startsAt = String(formData.get("startsAt") ?? "");
  let notice = "rescheduled";
  try {
    await rescheduleBooking(id, startsAt);
  } catch (error) {
    if (!(error instanceof SlotUnavailableError)) throw error;
    notice = "slot_taken";
  }
  refreshAdmin();
  redirect(`/admin/bookings/${id}?notice=${notice}`);
}

// ── Clients ────────────────────────────────────────────────────────────

export async function saveClientNotesAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await updateClientNotes(id, String(formData.get("notes") ?? "").slice(0, 5000));
  refreshAdmin();
  redirect(`/admin/clients/${id}?notice=saved`);
}

// ── Availability ───────────────────────────────────────────────────────

export async function addHoursAction(formData: FormData) {
  await requireAdmin();
  const parsed = weeklyHoursSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect("/admin/availability?notice=bad_hours");
  await addWeeklyHours(parsed.data.weekday, parsed.data.startTime, parsed.data.endTime);
  refreshAdmin();
  redirect("/admin/availability");
}

export async function removeHoursAction(formData: FormData) {
  await requireAdmin();
  await removeWeeklyHours(Number(formData.get("id")));
  refreshAdmin();
  redirect("/admin/availability");
}

export async function addTimeOffAction(formData: FormData) {
  await requireAdmin();
  const parsed = timeOffSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect("/admin/availability?notice=bad_time_off");
  const v = parsed.data;

  let startsAt: Date;
  let endsAt: Date;
  if (v.allDay || !v.startTime || !v.endTime) {
    // Whole days: from the first date 00:00 to the day after the last date 00:00.
    startsAt = manilaToUtc(v.date, "00:00");
    endsAt = manilaToUtc(addDays(v.endDate || v.date, 1), "00:00");
  } else {
    startsAt = manilaToUtc(v.date, v.startTime);
    endsAt = manilaToUtc(v.date, v.endTime);
  }
  if (endsAt <= startsAt) redirect("/admin/availability?notice=bad_time_off");

  await addTimeOff(startsAt, endsAt, v.reason || null);
  refreshAdmin();
  redirect("/admin/availability");
}

export async function removeTimeOffAction(formData: FormData) {
  await requireAdmin();
  await removeTimeOff(String(formData.get("id")));
  refreshAdmin();
  redirect("/admin/availability");
}

export async function saveSettingsAction(formData: FormData) {
  await requireAdmin();
  const parsed = settingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect("/admin/availability?notice=bad_settings");
  await saveSettings(parsed.data);
  refreshAdmin();
  redirect("/admin/availability?notice=settings_saved");
}
