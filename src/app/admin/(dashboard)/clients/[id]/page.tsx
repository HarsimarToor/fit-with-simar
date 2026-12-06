import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Notice } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { formatShortDateTime } from "@/lib/dates";
import { bookingIdSchema } from "@/server/validation/booking";
import { getClientDetail } from "@/server/services/client.service";
import { saveClientNotesAction } from "../../actions";

export const metadata: Metadata = { title: "Client" };

export default async function ClientDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const { id } = await params;
  const { notice } = await searchParams;
  if (!bookingIdSchema.safeParse(id).success) notFound(); // same UUID check

  const detail = await getClientDetail(id);
  if (!detail) notFound();
  const { client, history } = detail;

  return (
    <>
      <Link href="/admin/clients" className="mb-4 inline-block text-sm font-semibold text-muted hover:text-ink">
        ← Clients
      </Link>
      <h1 className="font-display mb-2 text-3xl font-extrabold">{client.name}</h1>
      <p className="mb-6 text-muted">
        <a href={`mailto:${client.email}`} className="underline break-all">{client.email}</a> ·{" "}
        <a href={`tel:${client.phone}`} className="underline">{client.phone}</a> · client since{" "}
        {formatShortDateTime(client.createdAt)}
      </p>
      <Notice code={notice} />

      <section className="mb-6 rounded-2xl bg-white p-4">
        <h2 className="mb-2 font-bold">Private notes</h2>
        <form action={saveClientNotesAction} className="space-y-3">
          <input type="hidden" name="id" value={client.id} />
          <textarea
            name="notes"
            defaultValue={client.notes ?? ""}
            rows={6}
            maxLength={5000}
            placeholder="Goals, weak points, what you recommended, follow-ups…"
            className="block w-full rounded-xl border-2 border-line p-3 text-base outline-none focus:border-ink"
          />
          <ConfirmButton>Save notes</ConfirmButton>
        </form>
        <p className="mt-2 text-xs text-muted">Only you can see these.</p>
      </section>

      <section>
        <h2 className="mb-3 font-bold">Bookings</h2>
        <ul className="divide-y divide-line rounded-2xl bg-white">
          {history.map((b) => (
            <li key={b.id}>
              <Link href={`/admin/bookings/${b.id}`} className="flex min-h-14 items-center justify-between gap-3 px-4 py-3">
                <span className="min-w-0">
                  <span className="block">{formatShortDateTime(b.startsAt)}</span>
                  {b.topic && <span className="block truncate text-sm text-muted">{b.topic}</span>}
                </span>
                <StatusBadge status={b.status} />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
