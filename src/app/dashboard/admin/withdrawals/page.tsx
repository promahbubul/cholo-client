"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { Withdrawal, WithdrawalStatus } from "@/lib/types";
import { StatusTabs } from "@/components/bookings/StatusTabs";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { PageLoader } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { METHOD_LABELS, WithdrawalsTable } from "@/components/withdrawals/WithdrawalsTable";

const TABS: { value: WithdrawalStatus | ""; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "completed", label: "Paid" },
  { value: "rejected", label: "Rejected" },
  { value: "", label: "All" },
];

export default function AdminWithdrawalsPage() {
  const [status, setStatus] = useState<WithdrawalStatus | "">("pending"); // what needs action first
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ["admin-withdrawals", status, page],
    queryFn: () => api<Withdrawal[]>(`/withdrawals?page=${page}&limit=10${status ? `&status=${status}` : ""}`),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold">Withdrawals</h1>
        <p className="text-sm text-gray-500">
          Owners asking for their earnings. Send the money yourself, then mark the request paid.
        </p>
      </div>

      <StatusTabs
        options={TABS}
        value={status}
        onChange={(s) => {
          setStatus(s);
          setPage(1);
        }}
      />

      {query.isPending ? (
        <PageLoader label="Loading withdrawals..." />
      ) : query.isError ? (
        <ErrorState message={query.error.message} onRetry={() => query.refetch()} />
      ) : query.data.data.length === 0 ? (
        <EmptyState
          icon="🏦"
          title={status === "pending" ? "Nothing to pay" : "No withdrawals"}
          text={status === "pending" ? "No owner is waiting for money right now." : "No withdrawals with this status."}
        />
      ) : (
        <div className={`flex flex-col gap-5 ${query.isFetching ? "opacity-60" : ""}`}>
          <WithdrawalsTable
            withdrawals={query.data.data}
            showOwner
            actions={(w) => (w.status === "pending" ? <Actions withdrawal={w} /> : null)}
          />
          <Pagination meta={query.data.meta!} onChange={setPage} />
        </div>
      )}
    </div>
  );
}

function Actions({ withdrawal: w }: { withdrawal: Withdrawal }) {
  const queryClient = useQueryClient();
  const process = useMutation({
    mutationFn: (body: { status: "completed" | "rejected"; note?: string }) =>
      api(`/withdrawals/${w._id}`, { method: "PATCH", body }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["stats", "admin"] }); // "owed to owners" changed
    },
  });
  const busy = process.isPending ? process.variables.status : null;

  function markPaid() {
    const to = `${METHOD_LABELS[w.method]} ${w.accountNumber} (${w.accountName})`;
    if (confirm(`Did you send ${formatPrice(w.amount)} to ${to}?`)) process.mutate({ status: "completed" });
  }

  function reject() {
    const note = prompt("Why are you rejecting it? The owner will see this, e.g. \"Wrong bKash number\".");
    if (note === null) return; // cancelled
    process.mutate({ status: "rejected", note });
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex gap-2">
        <Button className="px-3 py-1 text-sm" loading={busy === "completed"} disabled={!!busy} onClick={markPaid}>
          Mark paid
        </Button>
        <Button variant="secondary" className="px-3 py-1 text-sm text-red-600" loading={busy === "rejected"} disabled={!!busy} onClick={reject}>
          Reject
        </Button>
      </div>
      {process.isError && <p className="max-w-48 text-xs text-red-600">{process.error.message}</p>}
    </div>
  );
}
