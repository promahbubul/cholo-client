"use client";

import { useState } from "react";
import type { DateRange } from "@/lib/types";
import { isInRanges, monthGrid, todayInDhaka } from "@/lib/dates";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

type Selection = { start?: string; end?: string };

type Props = {
  booked: DateRange[]; // from GET /api/bookings/vehicle/:id/booked-dates
  selection?: Selection; // the dates the customer picked
  onPick?: (day: string) => void; // without it, the calendar is read-only
};

// A month calendar: past days greyed out, booked days crossed out,
// and (when onPick is given) free days can be clicked to choose a date range.
export function AvailabilityCalendar({ booked, selection = {}, onPick }: Props) {
  const today = todayInDhaka();
  const [year, month] = today.split("-").map(Number) as [number, number];
  // How many months ahead of the current month we are looking at
  const [offset, setOffset] = useState(0);

  const shown = new Date(Date.UTC(year, month - 1 + offset, 1));
  const cells = monthGrid(shown.getUTCFullYear(), shown.getUTCMonth());
  const title = shown.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

  const { start, end } = selection;
  const isSelectedEdge = (day: string) => day === start || day === end;
  const isBetween = (day: string) => !!start && !!end && day > start && day < end;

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
          const canClick = !!onPick && !isPast && !isBooked;

          let style = "text-gray-700";
          if (isPast) style = "text-gray-300";
          else if (isBooked) style = "bg-red-100 text-red-400 line-through";
          else if (isSelectedEdge(day)) style = "bg-emerald-600 font-semibold text-white";
          else if (isBetween(day)) style = "bg-emerald-100 text-emerald-800";
          else if (day === today) style = "font-bold text-emerald-700 ring-1 ring-emerald-500";

          return (
            <button
              key={day}
              type="button"
              disabled={!canClick}
              onClick={() => onPick?.(day)}
              title={isBooked ? "Booked" : undefined}
              aria-label={`${day}${isBooked ? ", booked" : ""}`}
              aria-pressed={onPick ? isSelectedEdge(day) || isBetween(day) : undefined}
              className={`rounded-lg py-1.5 ${style} ${canClick ? "cursor-pointer hover:ring-1 hover:ring-emerald-400" : "cursor-default"}`}
            >
              {Number(day.slice(8))}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <span className="size-3 rounded bg-red-100" /> Booked
        </span>
        {onPick && (
          <span className="flex items-center gap-1">
            <span className="size-3 rounded bg-emerald-600" /> Your dates
          </span>
        )}
        <span className="flex items-center gap-1">
          <span className="size-3 rounded ring-1 ring-emerald-500" /> Today
        </span>
      </div>
    </div>
  );
}
