"use client";

import { dateParts } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { DaySlots } from "@/lib/slots";

type Props = {
  days: DaySlots[];
  selected: string | null;
  onSelect: (date: string) => void;
};

/** A row of dates you swipe sideways. Days with no open times are greyed out. */
export function WeekStrip({ days, selected, onSelect }: Props) {
  return (
    <div
      className="-mx-5 flex snap-x snap-mandatory gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none]"
      role="listbox"
      aria-label="Choose a day"
    >
      {days.map((day) => {
        const { weekday, day: dayNumber, month } = dateParts(day.date);
        const open = day.slots.length > 0;
        const isSelected = day.date === selected;

        return (
          <button
            key={day.date}
            type="button"
            role="option"
            aria-selected={isSelected}
            disabled={!open}
            onClick={() => onSelect(day.date)}
            className={cn(
              "flex w-[4.25rem] shrink-0 snap-start flex-col items-center rounded-2xl border-2 py-3 transition",
              isSelected
                ? "border-ink bg-ink text-white"
                : open
                  ? "border-line bg-white hover:border-ink"
                  : "cursor-not-allowed border-transparent bg-mist text-muted/50",
            )}
          >
            <span className="text-xs font-semibold">{weekday}</span>
            <span className="font-display text-2xl font-extrabold">{dayNumber}</span>
            <span className="text-xs">{month}</span>
            <span
              className={cn(
                "mt-1 size-1.5 rounded-full",
                open ? (isSelected ? "bg-volt" : "bg-ink") : "bg-transparent",
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
