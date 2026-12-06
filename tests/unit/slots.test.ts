import { describe, expect, it } from "vitest";
import { generateSlots, type SlotRules } from "@/lib/slots";

// Monday 7 Dec 2026, 09:00 in Manila (= 01:00 UTC).
const now = new Date("2026-12-07T01:00:00.000Z");

const settings: SlotRules = {
  slotMinutes: 60,
  bufferMinutes: 0,
  minNoticeHours: 12,
  maxDaysAhead: 21,
};

// Tuesday 14:00–17:00 Manila → three one-hour slots.
const tuesday = [{ weekday: 2, startTime: "14:00", endTime: "17:00" }];

describe("generateSlots", () => {
  it("splits a block of hours into slots, in UTC", () => {
    const [, tue] = generateSlots({
      fromDate: "2026-12-07",
      days: 2,
      rules: tuesday,
      busy: [],
      settings,
      now,
    });
    expect(tue.date).toBe("2026-12-08");
    // 14:00, 15:00, 16:00 Manila = 06:00, 07:00, 08:00 UTC
    expect(tue.slots).toEqual([
      "2026-12-08T06:00:00.000Z",
      "2026-12-08T07:00:00.000Z",
      "2026-12-08T08:00:00.000Z",
    ]);
  });

  it("hides slots inside the minimum notice", () => {
    const lateNow = new Date("2026-12-07T20:00:00.000Z"); // Tue 04:00 Manila
    const [tue] = generateSlots({
      fromDate: "2026-12-08",
      days: 1,
      rules: tuesday,
      busy: [],
      settings,
      now: lateNow,
    });
    // 12 h notice from 04:00 = 16:00 Manila, so only the 16:00 slot remains.
    expect(tue.slots).toEqual(["2026-12-08T08:00:00.000Z"]);
  });

  it("removes slots that overlap a booking", () => {
    const [tue] = generateSlots({
      fromDate: "2026-12-08",
      days: 1,
      rules: tuesday,
      busy: [
        {
          startsAt: new Date("2026-12-08T07:00:00.000Z"),
          endsAt: new Date("2026-12-08T08:00:00.000Z"),
        },
      ],
      settings,
      now,
    });
    expect(tue.slots).toEqual(["2026-12-08T06:00:00.000Z", "2026-12-08T08:00:00.000Z"]);
  });

  it("keeps a buffer around bookings when one is set", () => {
    const [tue] = generateSlots({
      fromDate: "2026-12-08",
      days: 1,
      rules: [{ weekday: 2, startTime: "14:00", endTime: "18:00" }],
      busy: [
        {
          // A call booked 15:00–16:00 Manila
          startsAt: new Date("2026-12-08T07:00:00.000Z"),
          endsAt: new Date("2026-12-08T08:00:00.000Z"),
        },
      ],
      settings: { ...settings, bufferMinutes: 15 },
      now,
    });
    // Grid with a 15-min gap: 14:00, 15:15, 16:30.
    // 14:00 ends at 15:00 (no 15-min gap before the call), 15:15 overlaps it,
    // 16:30 starts after 16:00 + 15 min → only 16:30 is open.
    expect(tue.slots).toEqual(["2026-12-08T08:30:00.000Z"]);
  });

  it("returns no slots on days without hours", () => {
    const [mon] = generateSlots({
      fromDate: "2026-12-07",
      days: 1,
      rules: tuesday,
      busy: [],
      settings,
      now,
    });
    expect(mon.slots).toEqual([]);
  });
});
