import { ButtonLink } from "@/components/ui/button-link";
import { ArrowRight } from "@/components/ui/icons";
import { site } from "@/config/site";
import { formatPeso } from "@/lib/utils";
import { PhotoSlot } from "./photo-slot";

/** First screen: the promise, the proof (55 → 75 kg) and the main button. */
export function Hero() {
  const { startKg, nowKg, duration, photos } = site.transformation;
  const gained = nowKg - startKg;

  return (
    <section className="px-5 pt-10 pb-16 sm:px-8 sm:pt-16 sm:pb-24">
      <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-mist px-3 py-1 text-sm font-semibold">
            <span className="size-2 rounded-full bg-volt ring-2 ring-ink" />
            Online coaching · Philippines
          </p>
          <h1 className="text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-6xl">
            I gained {gained} kg the right way. Now it&apos;s your turn.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted">
            I went from {startKg} kg to {nowKg} kg in {duration}. In a{" "}
            {site.call.minutes}-minute call, I&apos;ll look at where you are and tell you
            exactly what&apos;s holding you back.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={site.booking.href} external={site.booking.external}>
              {site.booking.label} · {formatPeso(site.call.pricePhp)}
              <ArrowRight size={18} />
            </ButtonLink>
            <ButtonLink href="/#story" variant="outline">
              See my story
            </ButtonLink>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <PhotoSlot
            src={photos.before}
            alt={`${site.coach} at ${startKg} kg`}
            label="Before"
            weightKg={startKg}
          />
          <PhotoSlot
            src={photos.after}
            alt={`${site.coach} at ${nowKg} kg`}
            label="Now"
            weightKg={nowKg}
            highlight
          />
        </div>
      </div>
    </section>
  );
}
