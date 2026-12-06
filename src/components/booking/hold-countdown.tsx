"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/** Counts down to when the hold expires, then refreshes the page so it shows "expired". */
export function HoldCountdown({ expiresAt }: { expiresAt: string }) {
  const router = useRouter();
  const end = new Date(expiresAt).getTime();
  const [remaining, setRemaining] = useState(() => Math.max(0, end - Date.now()));

  useEffect(() => {
    const timer = setInterval(() => {
      const left = Math.max(0, end - Date.now());
      setRemaining(left);
      if (left === 0) {
        clearInterval(timer);
        router.refresh();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [end, router]);

  const minutes = Math.floor(remaining / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);

  return (
    <span className="font-display tabular-nums" aria-live="polite">
      {minutes}:{seconds.toString().padStart(2, "0")}
    </span>
  );
}
