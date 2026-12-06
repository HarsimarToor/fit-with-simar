import type { Metadata } from "next";
import Link from "next/link";
import { Notice, PageHeader } from "@/components/admin/page-header";
import { publicPhotoUrl } from "@/lib/storage";
import { listTestimonials } from "@/server/services/testimonial.service";

export const metadata: Metadata = { title: "Client results" };

export default async function ResultsPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const { notice } = await searchParams;
  const results = await listTestimonials();

  return (
    <>
      <PageHeader title="Client results">
        <Link
          href="/admin/results/new"
          className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm font-semibold text-white"
        >
          + Add result
        </Link>
      </PageHeader>
      <Notice code={notice} />

      {results.length === 0 ? (
        <p className="rounded-2xl bg-white p-6 text-muted">
          No results yet. The home page hides this section until you add one. Only add a client after they agree in
          writing.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {results.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/results/${r.id}`} className="block rounded-2xl bg-white p-3 hover:ring-2 hover:ring-ink">
                <div className="grid grid-cols-2 gap-2">
                  {[r.beforePath, r.afterPath].map((path, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={path}
                      src={publicPhotoUrl(path)}
                      alt={`${r.firstName} ${i === 0 ? "before" : "after"}`}
                      className="aspect-[3/4] w-full rounded-xl bg-mist object-cover"
                    />
                  ))}
                </div>
                <p className="mt-2 font-semibold">
                  {r.firstName} · {r.months} months
                  {!r.visible && <span className="ml-2 rounded-full bg-mist px-2 py-0.5 text-xs">Hidden</span>}
                </p>
                <p className="line-clamp-2 text-sm text-muted">&ldquo;{r.quote}&rdquo;</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
