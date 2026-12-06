import { emailLayout } from "./layout";

/** Sent to you (the coach) whenever a booking is confirmed. */
export function newBookingAlertEmail(data: {
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  when: string;
  topic: string | null;
  pricePhp: number;
  via: "payment" | "manual";
  meetUrl: string | null;
}) {
  const subject = `New booking: ${data.clientName}, ${data.when}`;
  const lines = [
    `${data.clientName} booked an Assessment Call.`,
    `When: ${data.when}`,
    `Email: ${data.clientEmail} · Mobile: ${data.clientPhone}`,
    `Paid: ₱${data.pricePhp}${data.via === "manual" ? " (confirmed manually)" : ""}`,
    `Wants help with: ${data.topic || "(not filled in)"}`,
    data.meetUrl ? `Meet link: ${data.meetUrl}` : "No Meet link was created. Add one in Google Calendar.",
  ];

  return {
    subject,
    html: emailLayout({
      heading: "New booking",
      paragraphs: lines,
      button: data.meetUrl ? { label: "Open the Meet link", url: data.meetUrl } : undefined,
    }),
    text: lines.join("\n"),
  };
}

/** Sent to you when a payment arrives for a slot that's no longer free. */
export function paymentConflictEmail(data: { clientName: string; clientEmail: string; when: string }) {
  const lines = [
    `${data.clientName} (${data.clientEmail}) paid for ${data.when}, but that slot was already taken by the time the payment arrived.`,
    "Contact them to pick another time, or refund them in your payment dashboard.",
  ];
  return {
    subject: `Action needed: payment for a taken slot (${data.clientName})`,
    html: emailLayout({ heading: "Payment needs your attention", paragraphs: lines }),
    text: lines.join("\n"),
  };
}
