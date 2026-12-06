"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatLongDate, formatTime } from "@/lib/dates";
import type { DaySlots } from "@/lib/slots";
import { formatPeso } from "@/lib/utils";
import { DetailsForm, type DetailsValues } from "./details-form";
import { TimeSlots } from "./time-slots";
import { WeekStrip } from "./week-strip";

type Props = {
  pricePhp: number;
  minutes: number;
  contactHref: string;
  /** true once PayMongo is set up: the button says "Continue to payment". */
  payOnline: boolean;
};

type LoadState = "loading" | "ready" | "error";

/**
 * The whole booking page in one client component:
 * 1. load open slots  2. pick a day  3. pick a time  4. fill details  5. hold.
 *
 * "use client" because it reacts to taps and keeps state in the browser.
 */
export function BookingFlow({ pricePhp, minutes, contactHref, payOnline }: Props) {
  const router = useRouter();
  const [days, setDays] = useState<DaySlots[]>([]);
  const [load, setLoad] = useState<LoadState>("loading");
  const [date, setDate] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const detailsRef = useRef<HTMLDivElement>(null);

  const loadSlots = useCallback(async () => {
    setLoad("loading");
    try {
      const response = await fetch("/api/slots", { cache: "no-store" });
      if (!response.ok) throw new Error(String(response.status));
      const data: { days: DaySlots[] } = await response.json();
      setDays(data.days);
      // Pre-select the first day that has an open time.
      setDate((current) =>
        current && data.days.some((d) => d.date === current && d.slots.length)
          ? current
          : (data.days.find((d) => d.slots.length)?.date ?? null),
      );
      setLoad("ready");
    } catch {
      setLoad("error");
    }
  }, []);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  function chooseSlot(value: string) {
    setSlot(value);
    setNotice(null);
    // On phones the form is below the fold: bring it into view.
    setTimeout(() => detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  async function submit(values: DetailsValues & { website: string }) {
    if (!slot) return;
    setSubmitting(true);
    setErrors({});
    setNotice(null);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, startsAt: slot }),
      });
      const data = await response.json();

      if (response.status === 201) {
        if (data.checkoutUrl) {
          // Payments are on: go to the payment page (a different website).
          window.location.href = data.checkoutUrl;
        } else {
          router.push(`/booking/${data.id}`);
        }
        return; // keep the button disabled while the next page loads
      }
      if (response.status === 400) setErrors(data.errors ?? {});
      else if (response.status === 409 || response.status === 502) {
        setNotice(data.error);
        if (response.status === 409) setSlot(null);
        await loadSlots();
      } else setNotice(data.error ?? "Something went wrong. Please try again.");
    } catch {
      setNotice("Couldn't reach the server. Check your connection and try again.");
    }
    setSubmitting(false);
  }

  if (load === "loading" && days.length === 0) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Loading open times">
        <div className="flex gap-2">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="h-24 w-[4.25rem] animate-pulse rounded-2xl bg-mist" />
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-xl bg-mist" />
          ))}
        </div>
      </div>
    );
  }

  if (load === "error") {
    return (
      <div className="rounded-3xl bg-mist p-6">
        <p className="font-semibold">Couldn&apos;t load open times.</p>
        <button type="button" onClick={loadSlots} className="mt-3 font-semibold underline">
          Try again
        </button>
      </div>
    );
  }

  const openDays = days.filter((d) => d.slots.length > 0);
  if (openDays.length === 0) {
    return (
      <div className="rounded-3xl bg-mist p-6">
        <p className="text-lg font-bold">New times are coming soon.</p>
        <p className="mt-2 text-muted">
          All slots are taken or not open yet. Message me and I&apos;ll find a time for you.
        </p>
        <a href={contactHref} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block font-semibold underline">
          Message me on Facebook
        </a>
      </div>
    );
  }

  const selectedDay = days.find((d) => d.date === date);

  return (
    <div className="space-y-8">
      {notice && (
        <p role="alert" className="rounded-2xl bg-red-50 p-4 font-medium text-red-700">
          {notice}
        </p>
      )}

      <section>
        <h2 className="mb-3 text-lg font-bold">1. Pick a day</h2>
        <WeekStrip
          days={days}
          selected={date}
          onSelect={(value) => {
            setDate(value);
            setSlot(null);
          }}
        />
      </section>

      {selectedDay && (
        <section>
          <h2 className="mb-3 text-lg font-bold">
            2. Pick a time{" "}
            <span className="text-sm font-medium text-muted">(Philippine time)</span>
          </h2>
          <TimeSlots slots={selectedDay.slots} selected={slot} onSelect={chooseSlot} />
        </section>
      )}

      {slot && (
        <section ref={detailsRef} className="scroll-mt-24">
          <h2 className="mb-3 text-lg font-bold">3. Your details</h2>
          <div className="mb-5 rounded-2xl bg-ink p-4 text-white">
            <p className="font-display text-lg font-extrabold">
              {formatLongDate(slot)} · {formatTime(slot)}
            </p>
            <p className="text-sm text-white/70">
              {minutes} minutes on Google Meet · {formatPeso(pricePhp)}
            </p>
          </div>
          <DetailsForm
            submitLabel={payOnline ? `Continue to payment · ${formatPeso(pricePhp)}` : "Hold my slot"}
            submitting={submitting}
            errors={errors}
            onSubmit={submit}
          />
          {payOnline && (
            <p className="mt-3 text-center text-sm text-muted">
              Pay securely with GCash, Maya or card. Your slot is held for 15 minutes.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
