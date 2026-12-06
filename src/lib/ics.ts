/**
 * Builds a calendar file (.ics) so the client can add the call to any
 * calendar app (Apple Calendar, Outlook…) from the confirmation email.
 */

function icsDate(date: Date) {
  // 2026-12-08T06:00:00.000Z → 20261208T060000Z
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function escape(text: string) {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

export function buildIcs(call: {
  uid: string;
  startsAt: Date;
  endsAt: Date;
  title: string;
  description: string;
  url?: string | null;
}) {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Fit with Simar//Booking//EN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${call.uid}@fitwithsimar`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(call.startsAt)}`,
    `DTEND:${icsDate(call.endsAt)}`,
    `SUMMARY:${escape(call.title)}`,
    `DESCRIPTION:${escape(call.description)}`,
    ...(call.url ? [`URL:${call.url}`, `LOCATION:${call.url}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function icsAttachment(ics: string) {
  return { filename: "fit-with-simar-call.ics", content: Buffer.from(ics).toString("base64") };
}
