import type { ReactNode } from "react";

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <h1 className="font-display text-3xl font-extrabold">{title}</h1>
      {children}
    </div>
  );
}

const notices: Record<string, string> = {
  confirmed: "Booking confirmed. The calendar event and emails were sent.",
  already_confirmed: "This booking was already confirmed.",
  conflict: "Couldn't confirm: that slot is taken by another booking. Reschedule or refund.",
  cancelled: "Booking cancelled. If they paid, refund them in your payment dashboard.",
  rescheduled: "Booking moved. Google emailed the client the new time.",
  slot_taken: "That time isn't available any more. Pick another.",
  saved: "Saved.",
  settings_saved: "Booking rules saved.",
  bad_hours: "Check the times: the end must be after the start.",
  bad_time_off: "Check the dates and times for the time off.",
  bad_settings: "Some numbers were out of range. Nothing was changed.",
  service_saved: "Saved. The website shows the change now.",
  bad_service: "Check the name and price. The Assessment Call always needs a price.",
  result_saved: "Saved. The website shows the change now.",
  deleted: "Deleted.",
};

/** One-line message after an action, from ?notice=… in the URL. */
export function Notice({ code }: { code?: string }) {
  if (!code || !notices[code]) return null;
  const bad = ["conflict", "slot_taken", "bad_hours", "bad_time_off", "bad_settings", "bad_service"].includes(code);
  return (
    <p
      role="status"
      className={bad ? "mb-6 rounded-2xl bg-red-50 p-4 font-medium text-red-700" : "mb-6 rounded-2xl bg-volt/40 p-4 font-medium"}
    >
      {notices[code]}
    </p>
  );
}
