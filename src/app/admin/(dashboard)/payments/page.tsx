import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/page-header";
import { formatShortDateTime } from "@/lib/dates";
import { formatPeso } from "@/lib/utils";
import { listPayments } from "@/server/services/payment.service";

export const metadata: Metadata = { title: "Payments" };

const methodNames: Record<string, string> = { gcash: "GCash", paymaya: "Maya", card: "Card", qrph: "QR Ph" };

export default async function PaymentsPage() {
  const payments = await listPayments();

  return (
    <>
      <PageHeader title="Payments" />
      {payments.length === 0 ? (
        <div className="rounded-2xl bg-white p-5 text-muted">
          <p>No online payments yet.</p>
          <p className="mt-2 text-sm">
            They appear here automatically once PayMongo is switched on. Bookings you confirm by hand (paid by
            GCash directly) show on the Overview and in Bookings, not here.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-line rounded-2xl bg-white">
          {payments.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/bookings/${p.bookingId}`} className="flex min-h-16 items-center justify-between gap-3 px-4 py-3">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{p.clientName}</span>
                  <span className="block text-sm text-muted">
                    {formatShortDateTime(p.paidAt)} · {methodNames[p.method ?? ""] ?? p.method ?? "—"}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block font-semibold">{formatPeso(p.amountCentavos / 100)}</span>
                  {p.feeCentavos != null && (
                    <span className="block text-xs text-muted">fee {formatPeso(p.feeCentavos / 100)}</span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
