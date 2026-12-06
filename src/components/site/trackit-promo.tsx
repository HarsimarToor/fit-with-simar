import { ButtonLink } from "@/components/ui/button-link";
import { Check, TrendingUp } from "@/components/ui/icons";
import { Section } from "@/components/ui/section";
import { site } from "@/config/site";
import { formatPeso } from "@/lib/utils";

/** Introduces TRACK IT, the separate tracking app (₱500/month). */
export function TrackItPromo() {
  const { trackIt } = site;

  return (
    <Section
      id="trackit"
      eyebrow="Also from Fit with Simar"
      title="TRACK IT: the app that keeps you on track."
      intro="Progress comes from what you do every day between calls. TRACK IT makes that easy to log and impossible to forget."
      dark
    >
      <div className="grid gap-8 md:grid-cols-[1.3fr_1fr] md:items-center">
        <ul className="grid gap-3 sm:grid-cols-2">
          {trackIt.features.map((feature) => (
            <li key={feature} className="flex gap-3 rounded-2xl bg-white/5 p-4">
              <Check size={18} className="mt-0.5 shrink-0 text-volt" strokeWidth={3} />
              <span className="text-white/85">{feature}</span>
            </li>
          ))}
        </ul>

        <div className="rounded-3xl bg-volt p-6 text-volt-ink sm:p-8">
          <TrendingUp size={28} />
          <p className="font-display mt-4 text-4xl font-extrabold">
            {formatPeso(trackIt.pricePhp)}
            <span className="text-lg font-bold"> / month</span>
          </p>
          <p className="mt-2 font-medium">Separate from coaching calls. Cancel any time.</p>
          {trackIt.href ? (
            <ButtonLink href={trackIt.href} external className="mt-6 w-full">
              Get TRACK IT
            </ButtonLink>
          ) : (
            <p className="mt-6 rounded-full border-2 border-volt-ink/30 py-3 text-center font-semibold">
              Launching soon
            </p>
          )}
        </div>
      </div>
    </Section>
  );
}
