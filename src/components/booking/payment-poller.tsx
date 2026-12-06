"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * Shown after PayMongo sends the client back. The payment is confirmed by the
 * webhook (server to server), which can take a few seconds, so we ask the
 * server every 3 seconds and refresh the page once the status changes.
 */
export function PaymentPoller({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const started = Date.now();
    const timer = setInterval(async () => {
      if (Date.now() - started > 2 * 60 * 1000) {
        setSlow(true);
        clearInterval(timer);
        return;
      }
      try {
        const response = await fetch(`/api/bookings/${bookingId}`, { cache: "no-store" });
        const data: { status?: string } = await response.json();
        if (data.status && data.status !== "pending_payment") {
          clearInterval(timer);
          router.refresh();
        }
      } catch {
        // network blip: try again on the next tick
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [bookingId, router]);

  return (
    <div className="flex items-center gap-3" role="status" aria-live="polite">
      {!slow && (
        <span className="size-5 animate-spin rounded-full border-2 border-ink border-t-transparent" />
      )}
      <p className="font-medium">
        {slow
          ? "This is taking longer than usual. If you paid, your booking will confirm shortly and you'll get an email. You can also message Simar."
          : "Confirming your payment…"}
      </p>
    </div>
  );
}
