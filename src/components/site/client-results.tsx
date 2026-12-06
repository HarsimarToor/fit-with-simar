import Image from "next/image";
import { Section } from "@/components/ui/section";
import type { listPublicResults } from "@/server/services/testimonial.service";

type Result = Awaited<ReturnType<typeof listPublicResults>>[number];

/** Client transformations. Hidden until you add one in Admin → Client results. */
export function ClientResults({ results }: { results: Result[] }) {
  if (results.length === 0) return null;

  return (
    <Section id="results" eyebrow="Client results" title="Real people, real progress.">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((result) => (
          <figure key={result.id} className="rounded-3xl border border-line p-4">
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  [result.beforeSrc, "before"],
                  [result.afterSrc, "after"],
                ] as const
              ).map(([src, when]) => (
                <div key={when} className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-mist">
                  <Image
                    src={src}
                    alt={`${result.firstName} ${when}`}
                    fill
                    sizes="(min-width: 1024px) 160px, (min-width: 640px) 25vw, 45vw"
                    className="object-cover"
                  />
                  <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-xs font-semibold capitalize">
                    {when}
                  </span>
                </div>
              ))}
            </div>
            <blockquote className="mt-4">&ldquo;{result.quote}&rdquo;</blockquote>
            <figcaption className="mt-2 text-sm text-muted">
              {result.firstName} · {result.months} {result.months === 1 ? "month" : "months"}
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}
