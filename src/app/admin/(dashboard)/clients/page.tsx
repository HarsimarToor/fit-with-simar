import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/page-header";
import { formatShortDateTime } from "@/lib/dates";
import { formatPeso } from "@/lib/utils";
import { listClients } from "@/server/services/client.service";

export const metadata: Metadata = { title: "Clients" };

export default async function ClientsPage() {
  const clients = await listClients();

  return (
    <>
      <PageHeader title="Clients">
        <p className="text-sm text-muted">{clients.length} total</p>
      </PageHeader>
      {clients.length === 0 ? (
        <p className="rounded-2xl bg-white p-5 text-muted">Clients appear here after their first booking.</p>
      ) : (
        <ul className="divide-y divide-line rounded-2xl bg-white">
          {clients.map((c) => (
            <li key={c.id}>
              <Link href={`/admin/clients/${c.id}`} className="flex min-h-16 items-center justify-between gap-3 px-4 py-3">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{c.name}</span>
                  <span className="block truncate text-sm text-muted">
                    {c.lastCall ? `Last call ${formatShortDateTime(c.lastCall)}` : "No calls yet"}
                  </span>
                </span>
                <span className="shrink-0 text-right text-sm">
                  <span className="block font-semibold">{c.calls} {c.calls === 1 ? "call" : "calls"}</span>
                  <span className="block text-muted">{formatPeso(c.totalPaid)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
