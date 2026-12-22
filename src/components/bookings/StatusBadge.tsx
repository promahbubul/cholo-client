import type { DisplayStatus } from "@/lib/booking";
import type { PaymentStatus } from "@/lib/types";

const STYLES: Record<DisplayStatus | PaymentStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  expired: "bg-gray-100 text-gray-500",
  paid: "bg-blue-100 text-blue-800",
  approved: "bg-emerald-100 text-emerald-800",
  completed: "bg-gray-800 text-white",
  cancelled: "bg-red-100 text-red-700",
  initiated: "bg-gray-100 text-gray-600",
  success: "bg-emerald-100 text-emerald-800",
  failed: "bg-red-100 text-red-700",
};

const LABELS: Partial<Record<DisplayStatus | PaymentStatus, string>> = {
  pending: "Awaiting payment",
  paid: "Paid · awaiting approval",
  initiated: "Started",
};

// A coloured pill for booking and payment statuses
export function StatusBadge({ status }: { status: DisplayStatus | PaymentStatus }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${STYLES[status]}`}>
      {LABELS[status] ?? status}
    </span>
  );
}
