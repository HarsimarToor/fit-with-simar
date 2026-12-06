import type { Metadata } from "next";
import Link from "next/link";
import { BookingFlow } from "@/components/booking/booking-flow";
import { Clock, Video, Wallet } from "@/components/ui/icons";
import { site } from "@/config/site";
import { paymentsEnabled } from "@/lib/paymongo";
import { formatPeso } from "@/lib/utils";
import { getPublicCatalog } from "@/server/services/catalog.service";

export const metadata: Metadata = {
  title: "Book your Assessment Call",
  description: `Pick a time for your 1-on-1 Assessment Call with ${site.coach}, online on Google Meet.`,
};

/** /book: the page itself is a server component (fast first paint, good SEO);
 *  the interactive part is the BookingFlow client component inside it. */
// Rendered per request so the payment switch (PAYMONGO_SECRET_KEY) takes effect
// as soon as it's set in Vercel, without a rebuild.
export const dynamic = "force-dynamic";

export default async function BookPage() {
  const { call } = await getPublicCatalog();
  const facts = [
    { icon: Clock, text: `${call.minutes} min` },
    { icon: Video, text: site.call.platform },
    { icon: Wallet, text: formatPeso(call.pricePhp) },
  ];

  return (
    <div className="min-h-dvh bg-white">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-2xl items-center justify-between px-5">
          <Link href="/" className="font-display text-lg font-extrabold">
            Fit with <span className="rounded bg-volt px-1.5 text-volt-ink">Simar</span>
          </Link>
          <Link href="/" className="text-sm font-semibold text-muted hover:text-ink">
            Back
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5 pt-8 pb-24">
        <p className="text-sm font-semibold text-muted">{call.name}</p>
        <h1 className="font-display mt-1 text-3xl leading-tight font-extrabold sm:text-4xl">
          Book your call with {site.coach}
        </h1>
        <ul className="mt-4 flex flex-wrap gap-2">
          {facts.map(({ icon: Icon, text }) => (
            <li
              key={text}
              className="inline-flex items-center gap-2 rounded-full bg-mist px-3 py-1.5 text-sm font-semibold"
            >
              <Icon size={16} /> {text}
            </li>
          ))}
        </ul>

        <div className="mt-10">
          <BookingFlow
            pricePhp={call.pricePhp}
            minutes={call.minutes}
            contactHref={site.contact.facebook}
            payOnline={paymentsEnabled()}
          />
        </div>

        <p className="mt-10 text-sm text-muted">
          Free reschedule or full refund up to {site.policies.refundHours} hours before your call.{" "}
          <Link href="/policies" className="underline">
            Policies
          </Link>
        </p>
      </main>
    </div>
  );
}
