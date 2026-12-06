import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { formatShortDateTime } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { listBookings, type BookingView } from "@/server/services/booking.service";

export const metadata: Metadata = { title: "Bookings" };

const tabs: { view: BookingView; label: string }[] = [
  { view: "upcoming", label: "Upcoming" },
  { view: "awaiting", label: "Awaiting payment" },
  { view: "past", label: "Past" },
  { view: "cancelled", label: "Cancelled" },
];

export default async function BookingsPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view: requested } = await searchParams;
  const view = tabs.some((t) => t.view === requested) ? (requested as BookingView) : "upcoming";
  const rows = await listBookings(view);

  return (
    <>
      <PageHeader title="Bookings" />
      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {tabs.map((tab) => (
          <Link
            key={tab.view}
            href={`/admin/bookings?view=${tab.view}`}
            className={cn(
              "inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-sm font-semibold",
              view === tab.view ? "bg-ink text-white" : "bg-white text-muted",
            )}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {rows.length === 0 ? (
        <p className="rounded-2xl bg-white p-5 text-muted">Nothing here yet.</p>
      ) : (
        <ul className="divide-y divide-line rounded-2xl bg-white">
          {rows.map((b) => (
            <li key={b.id}>
              <Link href={`/admin/bookings/${b.id}`} className="flex min-h-16 items-center justify-between gap-3 px-4 py-3">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{b.clientName}</span>
                  <span className="block text-sm text-muted">{formatShortDateTime(b.startsAt)}</span>
                </span>
                <StatusBadge status={b.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
