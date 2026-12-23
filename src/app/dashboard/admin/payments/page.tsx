"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/lib/api";
import type { Payment, PaymentStatus } from "@/lib/types";
import { PaymentsTable } from "@/components/bookings/PaymentsTable";
import { StatusTabs } from "@/components/bookings/StatusTabs";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { PageLoader } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";

const TABS: { value: PaymentStatus | ""; label: string }[] = [
  { value: "", label: "All" },
  { value: "success", label: "Success" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "initiated", label: "Started" },
];

export default function AdminPaymentsPage() {
  const [status, setStatus] = useState<PaymentStatus | "">("");
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ["admin-payments", status, page],
    queryFn: () => api<Payment[]>(`/payments?page=${page}&limit=10${status ? `&status=${status}` : ""}`),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold">All payments</h1>
        <p className="text-sm text-gray-500">Every payment attempt through SSLCommerz. Refunds of cancelled bookings are sent automatically; their status is checked when you open this page.</p>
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
        <PageLoader label="Loading payments..." />
      ) : query.isError ? (
        <ErrorState message={query.error.message} onRetry={() => query.refetch()} />
      ) : query.data.data.length === 0 ? (
        <EmptyState icon="💳" title="No payments" text="No payments with this status." />
      ) : (
        <div className={`flex flex-col gap-5 ${query.isFetching ? "opacity-60" : ""}`}>
          <PaymentsTable payments={query.data.data} showCustomer refundActions={(p) => <RefundActions payment={p} />} />
          <Pagination meta={query.data.meta!} onChange={setPage} />
        </div>
      )}
    </div>
  );
}

// "processing": ask SSLCommerz now instead of waiting. "failed": send it again.
function RefundActions({ payment: p }: { payment: Payment }) {
  const queryClient = useQueryClient();
  const action = useMutation({
    mutationFn: (kind: "check" | "retry") => api(`/payments/${p._id}/refund/${kind}`, { method: "POST" }),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-payments"] });
      queryClient.invalidateQueries({ queryKey: ["stats", "admin"] }); // revenue drops once refunded
    },
  });

  return (
    <>
      {p.refundStatus === "failed" && p.refundError && (
        <p className="text-xs text-red-600">SSLCommerz said: {p.refundError}</p>
      )}
      {p.refundStatus === "processing" && (
        <Button variant="secondary" className="px-2.5 py-1 text-xs" loading={action.isPending} onClick={() => action.mutate("check")}>
          Check now
        </Button>
      )}
      {p.refundStatus === "failed" && (
        <Button className="px-2.5 py-1 text-xs" loading={action.isPending} onClick={() => action.mutate("retry")}>
          Retry refund
        </Button>
      )}
      {action.isError && <p className="text-xs text-red-600">{action.error.message}</p>}
    </>
  );
}
