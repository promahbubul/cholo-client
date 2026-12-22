import type { BookingStatus, StatusCounts } from "@/lib/types";

const ROWS: { status: BookingStatus; label: string }[] = [
  { status: "pending", label: "Awaiting payment" },
  { status: "paid", label: "Paid, awaiting approval" },
  { status: "approved", label: "Approved" },
  { status: "completed", label: "Completed" },
  { status: "cancelled", label: "Cancelled" },
];

// How many bookings are in each status, as horizontal bars.
// Every row has its name and number written out, so the bars only show size:
// one colour is enough, and nothing depends on telling colours apart.
export function StatusBreakdown({ counts }: { counts: StatusCounts }) {
  const max = Math.max(...Object.values(counts), 1); // 1: avoid dividing by 0 when there are no bookings

  return (
    <ul className="flex flex-col gap-3">
      {ROWS.map(({ status, label }) => (
        <li key={status} className="flex flex-col gap-1">
          <div className="flex justify-between text-sm">
            <span className="text-gray-700">{label}</span>
            <span className="font-semibold tabular-nums">{counts[status]}</span>
          </div>
          <div className="h-2 rounded-full bg-gray-100">
            <div className="h-2 rounded-full bg-emerald-600" style={{ width: `${(counts[status] / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
