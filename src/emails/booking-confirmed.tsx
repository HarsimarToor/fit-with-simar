import { emailLayout } from "./layout";

/** Sent to the client when their booking is confirmed (paid). */
export function bookingConfirmedEmail(data: {
  firstName: string;
  when: string; // "Tuesday, December 8 · 5:00 PM"
  minutes: number;
  meetUrl: string | null;
  bookingUrl: string;
  rescheduleHours: number;
}) {
  const subject = `You're booked: ${data.when}`;
  const lines = [
    `Hi ${data.firstName}, your Assessment Call with Simar is confirmed.`,
    `When: ${data.when} (Philippine time), ${data.minutes} minutes.`,
    data.meetUrl
      ? `Where: Google Meet. Use the button below to join at the time of your call.`
      : `Where: Google Meet. The link is in the calendar invite and on your booking page.`,
    `Before the call, have ready: your current weight, what you eat on a normal day, how often you train, and your questions.`,
    `Need to reschedule? Message Simar at least ${data.rescheduleHours} hours before the call.`,
  ];

  return {
    subject,
    html: emailLayout({
      heading: "You're booked!",
      paragraphs: lines,
      button: { label: data.meetUrl ? "Join on Google Meet" : "View your booking", url: data.meetUrl ?? data.bookingUrl },
    }),
    text: [...lines, data.meetUrl ? `Meet link: ${data.meetUrl}` : "", `Your booking: ${data.bookingUrl}`]
      .filter(Boolean)
      .join("\n\n"),
  };
}
