import Image from "next/image";
import { Section } from "@/components/ui/section";
import { site } from "@/config/site";

/** Client transformations. Shows nothing until you add a result
 *  (with the client's written permission) in src/config/site.ts. */
export function ClientResults() {
  if (site.results.length === 0) return null;

  return (
    <Section id="results" eyebrow="Client results" title="Real people, real progress.">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {site.results.map((result) => (
          <figure key={result.firstName} className="rounded-3xl border border-line p-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-mist">
                <Image
                  src={result.beforeSrc}
                  alt={`${result.firstName} before`}
                  fill
                  sizes="160px"
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-mist">
                <Image
                  src={result.afterSrc}
                  alt={`${result.firstName} after`}
                  fill
                  sizes="160px"
                  className="object-cover"
                />
              </div>
            </div>
            <blockquote className="mt-4">&ldquo;{result.quote}&rdquo;</blockquote>
            <figcaption className="mt-2 text-sm text-muted">
              {result.firstName} · {result.months} months
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}
