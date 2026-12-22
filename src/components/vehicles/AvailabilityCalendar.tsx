"use client";

import { useState } from "react";
import type { DateRange } from "@/lib/types";
import { isInRanges, monthGrid, todayInDhaka } from "@/lib/dates";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

// A month calendar that greys out past days and marks booked days.
// The booked days come from GET /api/bookings/vehicle/:id/booked-dates.
export function AvailabilityCalendar({ booked }: { booked: DateRange[] }) {
  const today = todayInDhaka();
  const [year, month] = today.split("-").map(Number) as [number, number];
  // How many months ahead of the current month we are looking at
  const [offset, setOffset] = useState(0);

  const shown = new Date(Date.UTC(year, month - 1 + offset, 1));
  const cells = monthGrid(shown.getUTCFullYear(), shown.getUTCMonth());
  const title = shown.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <div className="select-none">
      <div className="mb-3 flex items-center justify-between">
        <button
          onClick={() => setOffset((o) => o - 1)}
          disabled={offset === 0} // no point looking at past months
          className="rounded-lg px-2 py-1 hover:bg-gray-100 disabled:opacity-30"
          aria-label="Previous month"
        >
          ←
        </button>
        <p className="font-medium">{title}</p>
        <button
          onClick={() => setOffset((o) => o + 1)}
          disabled={offset >= 11}
          className="rounded-lg px-2 py-1 hover:bg-gray-100 disabled:opacity-30"
          aria-label="Next month"
        >
          →
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-1 text-xs font-medium text-gray-400">
            {d}
          </div>
        ))}
        {cells.map((day, i) => {
          if (!day) return <div key={`blank-${i}`} />;
          const isPast = day < today;
          const isBooked = !isPast && isInRanges(day, booked);
          return (
            <div
              key={day}
              title={isBooked ? "Booked" : undefined}
              className={`rounded-lg py-1.5 ${
                isPast
                  ? "text-gray-300"
                  : isBooked
                    ? "bg-red-100 text-red-400 line-through"
                    : day === today
                      ? "font-bold text-emerald-700 ring-1 ring-emerald-500"
                      : "text-gray-700"
              }`}
            >
              {Number(day.slice(8))}
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex gap-4 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <span className="size-3 rounded bg-red-100" /> Booked
        </span>
        <span className="flex items-center gap-1">
          <span className="size-3 rounded ring-1 ring-emerald-500" /> Today
        </span>
      </div>
    </div>
  );
}
