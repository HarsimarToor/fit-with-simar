import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingStatus } from "@/components/booking/booking-status";
import { bookingIdSchema } from "@/server/validation/booking";
import { getBookingForClient } from "@/server/services/booking.service";

export const metadata: Metadata = {
  title: "Your booking",
  // Booking pages are private links: keep them out of Google.
  robots: { index: false },
};

// Always read fresh from the database: the status changes (held → paid).
export const dynamic = "force-dynamic";

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ paid?: string }>;
}) {
  const { id } = await params;
  const { paid } = await searchParams;
  if (!bookingIdSchema.safeParse(id).success) notFound();

  const booking = await getBookingForClient(id);
  if (!booking) notFound();

  return (
    <div className="min-h-dvh bg-white">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-xl items-center px-5">
          <Link href="/" className="font-display text-lg font-extrabold">
            Fit with <span className="rounded bg-volt px-1.5 text-volt-ink">Simar</span>
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-xl px-5 py-10">
        <BookingStatus booking={booking} returnedFromPayment={paid === "1"} />
        <p className="mt-8 text-sm text-muted">
          Keep this page&apos;s link: it always shows your booking&apos;s latest status.
        </p>
      </main>
    </div>
  );
}
