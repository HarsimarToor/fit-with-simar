import Link from "next/link";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { PageHeader } from "@/components/admin/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { StatusBadge } from "@/components/admin/status-badge";
import { formatShortDateTime } from "@/lib/dates";
import { formatPeso } from "@/lib/utils";
import { getOverview } from "@/server/services/admin-stats.service";
import { confirmBookingAction } from "./actions";

export default async function OverviewPage() {
  const data = await getOverview();
  const [next, ...later] = data.nextCalls;

  return (
    <>
      <PageHeader title="Overview" />

      {next ? (
        <section className="mb-6 rounded-3xl bg-ink p-5 text-white sm:p-6">
          <p className="text-sm font-semibold text-volt">Next call</p>
          <p className="font-display mt-1 text-2xl font-extrabold">{formatShortDateTime(next.startsAt)}</p>
          <p className="mt-1 text-white/75">{next.clientName}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {next.meetUrl && (
              <a
                href={next.meetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center rounded-full bg-volt px-5 text-sm font-semibold text-volt-ink"
              >
                Join Google Meet
              </a>
            )}
            <Link
              href={`/admin/bookings/${next.id}`}
              className="inline-flex min-h-11 items-center rounded-full border-2 border-white/30 px-5 text-sm font-semibold"
            >
              Details
            </Link>
          </div>
        </section>
      ) : (
        <p className="mb-6 rounded-3xl bg-white p-5 text-muted">No upcoming calls yet.</p>
      )}

      <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Calls this week" value={String(data.callsThisWeek)} />
        <StatCard label="Earned this month" value={formatPeso(data.revenueThisMonth)} hint="Before payment fees" />
        <StatCard label="Clients" value={String(data.clientsTotal)} />
        <StatCard label="New this month" value={String(data.clientsNewThisMonth)} />
      </div>

      <section className="mb-8">
        <h2 className="mb-3 text-lg font-bold">Awaiting payment</h2>
        {data.awaitingPayment.length === 0 ? (
          <p className="rounded-2xl bg-white p-4 text-muted">Nothing waiting.</p>
        ) : (
          <ul className="space-y-2">
            {data.awaitingPayment.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4">
                <Link href={`/admin/bookings/${b.id}`} className="min-w-0">
                  <p className="font-semibold">{b.clientName}</p>
                  <p className="text-sm text-muted">
                    {formatShortDateTime(b.startsAt)} · {b.clientPhone}
                  </p>
                  <div className="mt-1">
                    <StatusBadge status={b.holdActive ? "pending_payment" : "expired"} />
                  </div>
                </Link>
                <form action={confirmBookingAction}>
                  <input type="hidden" name="id" value={b.id} />
                  <ConfirmButton question={`Confirm ${b.clientName}'s booking? Only do this once you've received their ₱${b.pricePhp}.`}>
                    Paid: confirm
                  </ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      {later.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-bold">Coming up</h2>
          <ul className="divide-y divide-line rounded-2xl bg-white">
            {later.map((b) => (
              <li key={b.id}>
                <Link href={`/admin/bookings/${b.id}`} className="flex min-h-14 items-center justify-between gap-3 px-4">
                  <span className="font-medium">{b.clientName}</span>
                  <span className="text-sm text-muted">{formatShortDateTime(b.startsAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
