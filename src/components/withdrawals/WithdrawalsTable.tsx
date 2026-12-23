import type { ReactNode } from "react";
import { formatDate, formatPrice } from "@/lib/format";
import type { WithdrawMethod, Withdrawal, WithdrawalStatus } from "@/lib/types";

export const METHOD_LABELS: Record<WithdrawMethod, string> = { bkash: "bKash", nagad: "Nagad", bank: "Bank" };

const STATUS: Record<WithdrawalStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-amber-100 text-amber-800" },
  completed: { label: "Paid", className: "bg-emerald-100 text-emerald-800" },
  rejected: { label: "Rejected", className: "bg-red-100 text-red-700" },
};

export function WithdrawalBadge({ status }: { status: WithdrawalStatus }) {
  const s = STATUS[status];
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${s.className}`}>{s.label}</span>;
}

// Withdrawal history. The admin's list adds the owner column and an actions column.
export function WithdrawalsTable({ withdrawals, showOwner = false, actions }: {
  withdrawals: Withdrawal[];
  showOwner?: boolean;
  actions?: (w: Withdrawal) => ReactNode;
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
          <tr>
            <th className="px-4 py-3 font-medium">Requested</th>
            {showOwner && <th className="px-4 py-3 font-medium">Owner</th>}
            <th className="px-4 py-3 font-medium">Amount</th>
            <th className="px-4 py-3 font-medium">Send to</th>
            <th className="px-4 py-3 font-medium">Status</th>
            {actions && <th className="px-4 py-3 font-medium" />}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {withdrawals.map((w) => (
            <tr key={w._id} className="align-top">
              <td className="whitespace-nowrap px-4 py-3">{formatDate(w.createdAt)}</td>
              {showOwner && (
                <td className="px-4 py-3">
                  {typeof w.owner === "object" ? (
                    <>
                      <p className="font-medium">{w.owner.name}</p>
                      <p className="text-xs text-gray-500">{w.owner.email}</p>
                    </>
                  ) : (
                    "—"
                  )}
                </td>
              )}
              <td className="whitespace-nowrap px-4 py-3 font-semibold tabular-nums">{formatPrice(w.amount)}</td>
              <td className="px-4 py-3">
                <p className="font-medium">
                  {METHOD_LABELS[w.method]}
                  {w.bankName && <span className="font-normal text-gray-500"> · {w.bankName}</span>}
                </p>
                <p className="font-mono text-xs text-gray-600">{w.accountNumber}</p>
                <p className="text-xs text-gray-500">{w.accountName}</p>
              </td>
              <td className="px-4 py-3">
                <WithdrawalBadge status={w.status} />
                {w.processedAt && <p className="mt-1 text-xs text-gray-500">{formatDate(w.processedAt)}</p>}
                {w.adminNote && <p className="mt-1 max-w-56 text-xs text-red-700">{w.adminNote}</p>}
              </td>
              {actions && <td className="px-4 py-3 text-right">{actions(w)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
