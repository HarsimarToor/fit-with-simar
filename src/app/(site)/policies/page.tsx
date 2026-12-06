import type { Metadata } from "next";
import { site } from "@/config/site";
import { getPublicCatalog } from "@/server/services/catalog.service";

export const metadata: Metadata = {
  title: "Policies and privacy",
  description: `Rescheduling, refunds and privacy for ${site.name}.`,
};

const { rescheduleHours, refundHours } = site.policies;

/** The policy text. A function, because the call length comes from the database. */
const sectionsFor = (callMinutes: number) => [
  {
    title: "Rescheduling",
    points: [
      `You can reschedule your call for free up to ${rescheduleHours} hours before it starts, once per booking.`,
      `Less than ${rescheduleHours} hours before the call, the booking can't be moved.`,
    ],
  },
  {
    title: "Cancellations and refunds",
    points: [
      `Cancel at least ${refundHours} hours before your call for a full refund.`,
      `Cancellations less than ${refundHours} hours before the call, and no-shows, are not refunded.`,
      "If I have to cancel, you choose between a full refund and a free reschedule.",
      "Refunds go back to your original payment method. Payment provider fees may not be returned.",
    ],
  },
  {
    title: "During the call",
    points: [
      `Calls last ${callMinutes} minutes on ${site.call.platform}. If you join late, the call still ends on time.`,
      "The call is an assessment and Q&A. Diet and workout plans are separate paid services.",
    ],
  },
  {
    title: "Your privacy",
    points: [
      "When you book, I collect your name, email, mobile number and payment reference. I use them only to run your booking and contact you about it.",
      "Payments are handled by the payment provider. Your card or e-wallet details never reach this website.",
      "Health details you share during a call are not stored on this website.",
      "Client photos and stories are only published with written permission, and are removed on request.",
      `To see or delete your information, email ${site.contact.email}.`,
    ],
  },
  {
    title: "Health disclaimer",
    points: [
      "Coaching is general fitness guidance, not medical advice. Talk to a doctor before starting a new diet or training program, especially if you have a health condition.",
      "Results vary from person to person.",
    ],
  },
];

export default async function PoliciesPage() {
  const { call } = await getPublicCatalog();
  const sections = sectionsFor(call.minutes);
  return (
    <div className="px-5 py-12 sm:px-8 sm:py-20">
      <article className="mx-auto max-w-2xl">
        <h1 className="font-display text-4xl font-extrabold">Policies and privacy</h1>
        <p className="mt-3 text-muted">Short and clear, so you know where you stand.</p>
        {sections.map((section) => (
          <section key={section.title} className="mt-10">
            <h2 className="text-xl font-bold">{section.title}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-ink/85">
              {section.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </section>
        ))}
      </article>
    </div>
  );
}
