import { formatDate, formatPrice } from "@/lib/format";
import type { Payment } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

// Payment history. showCustomer adds a column for the admin, who sees everyone's payments.
export function PaymentsTable({ payments, showCustomer = false }: { payments: Payment[]; showCustomer?: boolean }) {
  return (
    // overflow-x-auto: on a phone the table scrolls sideways instead of breaking the layout
    <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
          <tr>
            <th className="px-4 py-3 font-medium">Date</th>
            {showCustomer && <th className="px-4 py-3 font-medium">Customer</th>}
            <th className="px-4 py-3 font-medium">Booking</th>
            <th className="px-4 py-3 font-medium">Amount</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Transaction</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {payments.map((p) => (
            <tr key={p._id} className="align-top">
              <td className="whitespace-nowrap px-4 py-3">{formatDate(p.paidAt ?? p.createdAt)}</td>
              {showCustomer && (
                <td className="px-4 py-3">
                  {typeof p.customer === "object" ? (
                    <>
                      <p className="font-medium">{p.customer.name}</p>
                      <p className="text-xs text-gray-500">{p.customer.email}</p>
                    </>
                  ) : (
                    "—"
                  )}
                </td>
              )}
              <td className="px-4 py-3">
                <p className="font-medium">{p.booking?.vehicle?.title ?? "—"}</p>
                {p.booking && (
                  <p className="text-xs text-gray-500">
                    {formatDate(p.booking.startDate)} – {formatDate(p.booking.endDate)}
                  </p>
                )}
              </td>
              <td className="whitespace-nowrap px-4 py-3 font-semibold">{formatPrice(p.amount)}</td>
              <td className="px-4 py-3">
                <StatusBadge status={p.status} />
                {p.note && <p className="mt-1 max-w-48 text-xs text-amber-700">{p.note}</p>}
              </td>
              <td className="px-4 py-3 font-mono text-xs text-gray-500">
                {p.tranId}
                {p.cardType && <p className="font-sans">{p.cardType}</p>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
