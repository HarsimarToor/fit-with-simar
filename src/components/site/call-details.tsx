import { ButtonLink } from "@/components/ui/button-link";
import { Check, Clock, Minus, Video, Wallet } from "@/components/ui/icons";
import { Section } from "@/components/ui/section";
import { site } from "@/config/site";
import { formatPeso } from "@/lib/utils";
import type { PublicCatalog } from "@/server/services/catalog.service";

/** What the Assessment Call is, what it isn't, and the price card. */
export function CallDetails({ call }: { call: PublicCatalog["call"] }) {
  const { covers, notIncluded, platform } = site.call;

  const facts = [
    { icon: Clock, text: `${call.minutes} minutes, one-on-one` },
    { icon: Video, text: `Online on ${platform}` },
    { icon: Wallet, text: "Pay by GCash, Maya or card" },
  ];

  return (
    <Section
      id="call"
      eyebrow="Start here"
      title={`The ${call.name}`}
      intro="One hour to understand your body and your goal, with an honest answer about what to do next."
    >
      <div className="grid gap-6 md:grid-cols-[1.3fr_1fr]">
        <div className="rounded-3xl border border-line p-6 sm:p-8">
          <h3 className="text-lg font-bold">What we cover</h3>
          <ul className="mt-4 space-y-3">
            {covers.map((item) => (
              <li key={item} className="flex gap-3">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-volt text-volt-ink">
                  <Check size={14} strokeWidth={3} />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <h3 className="mt-8 text-lg font-bold">Not part of the call</h3>
          <ul className="mt-4 space-y-3">
            {notIncluded.map((item) => (
              <li key={item} className="flex gap-3 text-muted">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-mist">
                  <Minus size={14} strokeWidth={3} />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col rounded-3xl bg-ink p-6 text-white shadow-2xl shadow-ink/20 sm:p-8 md:sticky md:top-24 md:self-start">
          <p className="text-sm font-semibold text-volt">{call.name}</p>
          <p className="font-display mt-2 text-5xl font-extrabold">{formatPeso(call.pricePhp)}</p>
          <ul className="mt-6 space-y-3">
            {facts.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-white/85">
                <Icon size={18} className="text-volt" />
                {text}
              </li>
            ))}
          </ul>
          <ButtonLink
            href={site.booking.href}
            external={site.booking.external}
            variant="volt"
            className="mt-8 w-full"
          >
            {site.booking.label}
          </ButtonLink>
          <p className="mt-3 text-center text-sm text-white/60">
            Free reschedule up to {site.policies.rescheduleHours} hours before
          </p>
        </div>
      </div>
    </Section>
  );
}
