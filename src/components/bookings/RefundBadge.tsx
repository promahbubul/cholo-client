import type { RefundStatus } from "@/lib/types";

type ShownRefund = Exclude<RefundStatus, "none">;

const STYLES: Record<ShownRefund, string> = {
  processing: "bg-amber-100 text-amber-800",
  refunded: "bg-emerald-100 text-emerald-800",
  failed: "bg-orange-100 text-orange-800",
};

// "failed" means SSLCommerz refused to start it and the admin will retry,
// so for the customer the money is simply not back yet
const LABELS: Record<ShownRefund, string> = {
  processing: "Refund processing",
  refunded: "Refunded",
  failed: "Refund delayed",
};

// forAdmin: the admin sees the plain truth ("Refund failed"), the customer a calmer word
export function RefundBadge({ status, forAdmin = false }: { status: ShownRefund; forAdmin?: boolean }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLES[status]}`}>
      {forAdmin && status === "failed" ? "Refund failed" : LABELS[status]}
    </span>
  );
}
