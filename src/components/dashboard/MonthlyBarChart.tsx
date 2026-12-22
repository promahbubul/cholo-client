"use client";

import { useState } from "react";
import { formatMonth, formatPrice } from "@/lib/format";
import type { MonthlyTotal } from "@/lib/types";

// Round the top of the axis up to a "nice" number: 2,700 → 3,000, 640 → 700.
// Then the grid lines land on readable values instead of 2,743.
function niceMax(value: number) {
  if (value <= 0) return 1000;
  const step = 10 ** Math.floor(Math.log10(value)); // 2,700 → 1,000
  return Math.ceil(value / step) * step;
}

// Money per month as bars. Plain HTML and CSS, no chart library:
// each bar's height is just its share of the top of the axis, in %.
export function MonthlyBarChart({ data, label }: { data: MonthlyTotal[]; label: string }) {
  const [showTable, setShowTable] = useState(false);
  const max = niceMax(Math.max(...data.map((d) => d.total)));
  const gridLines = [max, max / 2, 0];

  return (
    <div className="flex flex-col gap-3">
      {showTable ? (
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-gray-500">
            <tr>
              <th className="py-1 font-medium">Month</th>
              <th className="py-1 text-right font-medium">{label}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.map((d) => (
              <tr key={d.month}>
                <td className="py-1.5">{formatMonth(d.month, true)}</td>
                <td className="py-1.5 text-right tabular-nums">{formatPrice(d.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="flex gap-2">
          {/* Y axis labels */}
          <div className="flex h-48 flex-col justify-between pb-6 text-right text-xs tabular-nums text-gray-400">
            {gridLines.map((v) => (
              <span key={v} className="-translate-y-1/2 first:translate-y-0 last:translate-y-0">
                {formatPrice(v)}
              </span>
            ))}
          </div>

          <div className="relative h-48 flex-1">
            {/* Grid lines behind the bars */}
            <div className="absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between" aria-hidden>
              {gridLines.map((v) => (
                <div key={v} className={`border-t ${v === 0 ? "border-gray-300" : "border-dashed border-gray-200"}`} />
              ))}
            </div>

            {/* One column per month. The whole column is the hover target, not just the bar,
                so even a tiny bar is easy to point at. */}
            <div className="relative flex h-full gap-0.5">
              {data.map((d) => (
                <div
                  key={d.month}
                  tabIndex={0}
                  aria-label={`${formatMonth(d.month, true)}: ${formatPrice(d.total)}`}
                  className="group relative flex flex-1 flex-col items-center outline-none"
                >
                  <div className="flex w-full flex-1 items-end justify-center pb-px">
                    <div
                      className="w-full max-w-10 rounded-t bg-emerald-600 transition-colors group-hover:bg-emerald-700 group-focus:bg-emerald-700"
                      style={{ height: `${(d.total / max) * 100}%` }}
                    />
                  </div>
                  <span className="h-6 pt-1 text-xs text-gray-500">{formatMonth(d.month)}</span>

                  {/* Tooltip, shown on hover or keyboard focus */}
                  <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-gray-900 px-2.5 py-1.5 text-xs text-white shadow group-hover:block group-focus:block">
                    <p className="text-gray-300">{formatMonth(d.month, true)}</p>
                    <p className="font-semibold tabular-nums">{formatPrice(d.total)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <button type="button" onClick={() => setShowTable((s) => !s)} className="self-end text-xs font-medium text-emerald-700 hover:underline">
        {showTable ? "Show as chart" : "Show as table"}
      </button>
    </div>
  );
}
