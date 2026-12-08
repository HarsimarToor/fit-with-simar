import { ButtonLink } from "@/components/ui/button-link";
import { ArrowRight, Clock, TrendingUp, Wallet } from "@/components/ui/icons";
import { site } from "@/config/site";
import { formatPeso } from "@/lib/utils";
import type { PublicCatalog } from "@/server/services/catalog.service";
import { PhotoSlot } from "./photo-slot";

/** First screen: the promise, the proof (55 → 75 kg) and the main button. */
export function Hero({ call }: { call: PublicCatalog["call"] }) {
  const { startKg, nowKg, duration, photos } = site.transformation;
  const gained = nowKg - startKg;

  const proof = [
    { icon: TrendingUp, text: `+${gained} kg gained naturally` },
    { icon: Clock, text: `${call.minutes}-min 1-on-1 call` },
    { icon: Wallet, text: "GCash · Maya · card" },
  ];

  return (
    <section className="relative overflow-hidden px-5 pt-10 pb-16 sm:px-8 sm:pt-16 sm:pb-24">
      {/* Soft volt glow behind the photos: pure CSS, no image file. */}
      <div
        aria-hidden="true"
        className="bg-volt/35 pointer-events-none absolute -top-24 right-[-30%] size-[520px] rounded-full blur-3xl md:right-[-10%]"
      />

      <div className="relative mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="border-line mb-5 inline-flex items-center gap-2 rounded-full border bg-white px-3 py-1 text-sm font-semibold">
            <span className="relative flex size-2">
              <span className="bg-volt absolute inline-flex size-full animate-ping rounded-full" />
              <span className="bg-ink relative inline-flex size-2 rounded-full" />
            </span>
            Taking new clients · Online, Philippines
          </p>

          <h1 className="font-display isolate text-[2.6rem] leading-[1.02] font-extrabold text-balance sm:text-6xl">
            I gained {gained} kg the right way.{" "}
            <span className="relative whitespace-nowrap">
              <span className="bg-volt absolute inset-x-0 bottom-1 -z-10 h-3 sm:h-4" />
              Your turn.
            </span>
          </h1>

          <p className="text-muted mt-5 max-w-lg text-lg">
            From {startKg} kg to {nowKg} kg in {duration}. In one call,
            I&apos;ll look at where you are and show you exactly what&apos;s
            holding you back.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink
              href={site.booking.href}
              external={site.booking.external}
            >
              {site.booking.label} · {formatPeso(call.pricePhp)}
              <ArrowRight size={18} />
            </ButtonLink>
            <ButtonLink href="/#story" variant="outline">
              See my story
            </ButtonLink>
          </div>

          <ul className="text-muted mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
            {proof.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon size={16} className="text-ink" />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <PhotoSlot
              src={photos.before[0]?.src ?? null}
              alt={`${site.coach} at ${startKg} kg`}
              label="Before"
              weightKg={startKg}
            />
            <PhotoSlot
              src={photos.after[0]?.src ?? null}
              alt={`${site.coach} at ${nowKg} kg`}
              label="Now"
              weightKg={nowKg}
              highlight
            />
          </div>
          {/* The gain, pinned between the two photos. */}
          <div className="bg-ink absolute top-1/2 left-1/2 flex size-20 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full text-white shadow-xl ring-4 ring-white sm:size-24">
            <span className="font-display text-volt text-xl font-extrabold sm:text-2xl">
              +{gained}
            </span>
            <span className="text-xs font-semibold">kg</span>
          </div>
        </div>
      </div>
    </section>
  );
}
