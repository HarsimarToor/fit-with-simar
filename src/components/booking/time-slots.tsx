"use client";

import { formatTime } from "@/lib/dates";
import { cn } from "@/lib/utils";

type Props = {
  slots: string[];
  selected: string | null;
  onSelect: (slot: string) => void;
};

/** The open times for one day, as big tappable buttons (3 per row on phones). */
export function TimeSlots({ slots, selected, onSelect }: Props) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" role="listbox" aria-label="Choose a time">
      {slots.map((slot) => {
        const isSelected = slot === selected;
        return (
          <button
            key={slot}
            type="button"
            role="option"
            aria-selected={isSelected}
            onClick={() => onSelect(slot)}
            className={cn(
              "min-h-12 rounded-xl border-2 text-base font-semibold transition",
              isSelected
                ? "border-ink bg-volt text-volt-ink"
                : "border-line bg-white hover:border-ink",
            )}
          >
            {formatTime(slot)}
          </button>
        );
      })}
    </div>
  );
}
